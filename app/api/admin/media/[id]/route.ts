import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, queryAll, queryOne, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
const CATEGORIES = new Set(['hero', 'destination', 'package', 'hotel', 'vehicle', 'general']);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRow(r: Record<string, any>) {
  return {
    id: Number(r.id), title: String(r.title || ''), url: String(r.url || ''), category: String(r.category || 'general'),
    alt: String(r.alt || ''), mime: String(r.mime || 'image/webp'), size: Number(r.size || 0), source: String(r.source || 'upload'), createdAt: String(r.created_at || '')
  };
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiPermission(req, 'media:write');
  if (!gate.ok) return gate.response;
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  const existing = queryOne('SELECT * FROM media WHERE id = ?', id);
  if (!existing) return NextResponse.json({ ok: false, error: 'Media item not found.' }, { status: 404 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }

  const title = String(body.title ?? existing.title).trim().slice(0, 160);
  const alt = String(body.alt ?? existing.alt).trim().slice(0, 250);
  const category = CATEGORIES.has(String(body.category)) ? String(body.category) : String(existing.category);
  const url = String(body.url ?? existing.url).trim().slice(0, 500);

  const safeUrl = (url.startsWith('/') && !url.startsWith('//')) || url.startsWith('https://');
  if (!safeUrl) return NextResponse.json({ ok: false, error: 'Image URL must start with / (local image) or https://.' }, { status: 400 });

  getDb().prepare('UPDATE media SET title = ?, alt = ?, category = ?, url = ? WHERE id = ?').run(title, alt, category, url, id);
  logAudit(gate.admin.id, gate.admin.name, 'MEDIA_EDIT', 'media', id, title);
  return NextResponse.json({ ok: true, item: mapRow(queryAll('SELECT * FROM media WHERE id = ?', id)[0]) });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiPermission(req, 'media:delete');
  if (!gate.ok) return gate.response;
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  const existing = queryOne('SELECT * FROM media WHERE id = ?', id);
  if (!existing) return NextResponse.json({ ok: false, error: 'Media item not found or already removed.' }, { status: 404 });

  const mode = new URL(req.url).searchParams.get('mode') || 'delete';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rec = existing as Record<string, any>;
  const url = String(rec.url || '');

  if (mode !== 'library') {
    // Check whether this image is currently referenced anywhere public
    const refs: string[] = [];
    const sMatch = getDb().prepare('SELECT key FROM website_settings WHERE value LIKE ? LIMIT 3').all(`%${url}%`) as unknown as { key: string }[];
    for (const r of sMatch) refs.push(`site setting "${r.key}"`);
    const pMatch = getDb().prepare('SELECT name FROM tour_packages WHERE image = ? OR images LIKE ? LIMIT 3').all(url, `%${url}%`) as unknown as { name: string }[];
    for (const r of pMatch) refs.push(`package "${r.name}"`);
    const dMatch = getDb().prepare('SELECT name FROM destinations WHERE image = ? OR gallery LIKE ? LIMIT 3').all(url, `%${url}%`) as unknown as { name: string }[];
    for (const r of dMatch) refs.push(`destination "${r.name}"`);

    if (refs.length) {
      return NextResponse.json({
        ok: false,
        inUse: true,
        error: `This photo is currently being used by: ${refs.join(', ')}. You can choose “Remove from Library Only” (keeps the file live on those pages) or replace it first.`
      }, { status: 409 });
    }
  }

  getDb().prepare('DELETE FROM media WHERE id = ?').run(id);

  // Physically delete uploaded files from root uploads/ ONLY (never touch curated public/ images), and never in libraryOnly mode.
  if (mode !== 'library' && String(rec.source) === 'upload' && /^(\/api\/media-file\/|\/uploads\/)[a-f0-9]{32}\.webp$/.test(url)) {
    const filename = path.posix.basename(url);
    const fullPath = path.join(UPLOAD_DIR, filename);
    if (path.dirname(fullPath) === UPLOAD_DIR && fs.existsSync(fullPath)) {
      try { fs.unlinkSync(fullPath); } catch (e) { console.warn('Unlink media warning:', e); }
    }
  }

  logAudit(gate.admin.id, gate.admin.name, 'MEDIA_DELETE', 'media', id, `mode=${mode} ${rec.title}`);
  return NextResponse.json({ ok: true });
}
