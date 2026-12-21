import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { getDb, queryAll, logAudit } from '@/lib/db';
import { requireAnyPermission, requireApiPermission } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const CATEGORIES = new Set(['hero', 'destination', 'package', 'hotel', 'vehicle', 'general']);

interface MediaItem {
  id: number;
  title: string;
  url: string;
  category: string;
  alt: string;
  mime: string;
  size: number;
  source: string;
  createdAt: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapMedia(r: Record<string, any>): MediaItem {
  return {
    id: Number(r.id), title: String(r.title || ''), url: String(r.url || ''), category: String(r.category || 'general'),
    alt: String(r.alt || ''), mime: String(r.mime || 'image/webp'), size: Number(r.size || 0), source: String(r.source || 'upload'), createdAt: String(r.created_at || '')
  };
}

function looksLikeAllowedImage(buf: Buffer): boolean {
  if (buf.length < 16) return false;
  const isJpg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
  const isWebp = buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  const head6 = buf.toString('ascii', 0, 6);
  const isGif = head6 === 'GIF87a' || head6 === 'GIF89a';
  return isJpg || isPng || isWebp || isGif;
}

export async function GET(req: Request) {
  const gate = await requireAnyPermission(req, ['catalog:read', 'media:write', 'settings:write', 'content:write']);
  if (!gate.ok) return gate.response;
  const category = new URL(req.url).searchParams.get('category');
  const rows = category && category !== 'all'
    ? queryAll('SELECT * FROM media WHERE category = ? ORDER BY id DESC', category)
    : queryAll('SELECT * FROM media ORDER BY id DESC');
  return NextResponse.json({ ok: true, items: rows.map(mapMedia) });
}

export async function POST(req: Request) {
  const gate = await requireApiPermission(req, 'media:write');
  if (!gate.ok) return gate.response;

  const contentType = req.headers.get('content-type') || '';
  let buffer: Buffer | null = null;
  let category = 'general';
  let title = '';
  let alt = '';
  let originalName = '';

  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });

    if (contentType.includes('multipart/form-data')) {
      const form = await req.formData();
      const file = form.get('file');
      if (!(file instanceof File)) {
        return NextResponse.json({ ok: false, error: 'Please choose a JPG, PNG or WebP image file to upload.' }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ ok: false, error: 'Image size must be 8 MB or smaller.' }, { status: 400 });
      }
      const origName = String(file.name || '');
      originalName = origName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 100);
      const mime = (file.type || '').toLowerCase();
      const ext = path.extname(origName).toLowerCase();
      const allowedMime = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'].includes(mime);
      const allowedExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext);
      if (!allowedMime && !allowedExt) {
        return NextResponse.json({ ok: false, error: 'Only JPG, PNG, WebP or GIF images are allowed (SVG files are not accepted for security).' }, { status: 400 });
      }
      const arr = Buffer.from(await file.arrayBuffer());
      if (arr.length > MAX_BYTES) return NextResponse.json({ ok: false, error: 'Image exceeds 8 MB.' }, { status: 400 });
      buffer = arr;
      category = String(form.get('category') || 'general').toLowerCase();
      title = String(form.get('title') || '').trim().slice(0, 160);
      alt = String(form.get('alt') || '').trim().slice(0, 250);
    } else {
      const body = await req.json();
      // Allow registering an existing local image URL or external https URL in the library
      if (typeof body.url === 'string' && !body.dataUrl && !body.base64) {
        const u = body.url.trim().slice(0, 500);
        const safe = (u.startsWith('/') && !u.startsWith('//')) || u.startsWith('https://');
        if (!safe) return NextResponse.json({ ok: false, error: 'URL must be a local path (/images/... or /uploads/...) or https:// URL.' }, { status: 400 });
        category = CATEGORIES.has(String(body.category)) ? String(body.category) : 'general';
        title = String(body.title || '').trim().slice(0, 160) || 'Site Image';
        alt = String(body.alt || '').trim().slice(0, 250);
        const res = getDb().prepare("INSERT INTO media (title, url, category, alt, mime, size, source) VALUES (?, ?, ?, ?, 'image/webp', 0, 'url')").run(title, u, category, alt);
        const id = Number(res.lastInsertRowid);
        logAudit(gate.admin.id, gate.admin.name, 'MEDIA_URL_ADD', 'media', id, title);
        const row = queryAll('SELECT * FROM media WHERE id = ?', id)[0];
        return NextResponse.json({ ok: true, item: mapMedia(row) });
      }

      const rawData = String(body.dataUrl || body.base64 || '');
      const base64Part = rawData.includes(',') ? rawData.split(',')[1] : rawData;
      if (!base64Part || base64Part.length > Math.ceil(MAX_BYTES * 1.4)) {
        return NextResponse.json({ ok: false, error: 'Invalid or oversized image data (max 8 MB).' }, { status: 400 });
      }
      buffer = Buffer.from(base64Part, 'base64');
      category = String(body.category || 'general').toLowerCase();
      title = String(body.title || '').trim().slice(0, 160);
      alt = String(body.alt || '').trim().slice(0, 250);
    }

    if (!buffer || !looksLikeAllowedImage(buffer)) {
      return NextResponse.json({ ok: false, error: 'This file is not a valid JPG, PNG or WebP image (magic-byte signature check failed).' }, { status: 400 });
    }
    if (buffer.length > MAX_BYTES) {
      return NextResponse.json({ ok: false, error: 'Image exceeds maximum 8 MB size.' }, { status: 400 });
    }

    // Process via sharp — strips embedded scripts/metadata, validates real image structure
    const webp = await sharp(buffer, { limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: 2200, height: 2200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();

    const safeCategory = CATEGORIES.has(category) ? category : 'general';
    const filename = `${crypto.randomBytes(16).toString('hex')}.webp`;
    const fullPath = path.join(UPLOAD_DIR, filename);
    fs.writeFileSync(fullPath, webp);

    const finalTitle = title || originalName || `Kashmir Upload ${new Date().toLocaleDateString('en-IN')}`;
    const finalAlt = alt || finalTitle;
    const publicUrl = `/api/media-file/${filename}`;

    const ins = getDb()
      .prepare('INSERT INTO media (title, url, category, alt, mime, size, source) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(finalTitle, publicUrl, safeCategory, finalAlt, 'image/webp', webp.length, 'upload');
    const id = Number(ins.lastInsertRowid);
    logAudit(gate.admin.id, gate.admin.name, 'MEDIA_UPLOAD', 'media', id, `${finalTitle} (${Math.round(webp.length / 1024)} KB)`);

    const row = queryAll('SELECT * FROM media WHERE id = ?', id)[0];
    return NextResponse.json({ ok: true, item: mapMedia(row) });
  } catch (e) {
    console.error('Media upload failed:', e);
    return NextResponse.json({ ok: false, error: 'Could not process this image. Please ensure it is a genuine JPG, PNG or WebP file under 8 MB.' }, { status: 400 });
  }
}
