import { NextResponse } from 'next/server';
import { setSettingsBulk, logAudit } from '@/lib/db';
import { requireAnyPermission } from '@/lib/auth';
import { ALLOWED_ADMIN_SETTING_KEYS, CONTENT_KEYS_FOR_EDITORS } from '@/lib/validation';
import { hasPermission } from '@/lib/permissions';
import type { SessionAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const COLOUR_KEYS = new Set(['brand_primary', 'brand_gold', 'brand_mountain', 'brand_ivory']);
const IMAGE_URL_KEYS = new Set(['logo_url', 'favicon_url', 'offer_image', 'about_image1', 'about_image2']);
const SOCIAL_URL_KEYS = new Set(['social_facebook', 'social_instagram', 'social_youtube', 'social_twitter', 'social_linkedin', 'social_pinterest']);

function isSafeUrl(val: string, allowRelative = true): boolean {
  if (!val) return true;
  if (allowRelative && val.startsWith('/') && !val.startsWith('//')) return true;
  try {
    const u = new URL(val);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  const gate = await requireAnyPermission(req, ['settings:read', 'content:write']);
  if (!gate.ok) return gate.response;
  // SECURITY: Content editors/managers only receive content-editable keys — never WhatsApp numbers, branding colours or contact details.
  const dbRows = (await import('@/lib/db')).queryAll<{ key: string; value: string }>('SELECT key, value FROM website_settings');
  const rawMap = new Map(dbRows.map((r) => [r.key, String(r.value ?? '')]));
  const canReadAll = hasPermission(gate.admin.role, 'settings:read');
  const keys = canReadAll ? Array.from(ALLOWED_ADMIN_SETTING_KEYS) : Array.from(CONTENT_KEYS_FOR_EDITORS);
  const values: Record<string, string> = {};
  for (const k of keys) values[k] = rawMap.get(k) || '';
  return NextResponse.json({
    ok: true,
    values,
    canEditAllSettings: hasPermission(gate.admin.role, 'settings:write'),
    role: gate.admin.role
  });
}

export async function PUT(req: Request) {
  // Pre-auth check for safe error codes
  const gateRead = await requireAnyPermission(req, ['settings:write', 'content:write']);
  if (!gateRead.ok) return gateRead.response;
  const admin: SessionAdmin = gateRead.admin;

  let body: { settings?: Record<string, unknown> };
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 }); }
  const raw = body.settings || {};
  const entries = Object.entries(raw);
  if (!entries.length) return NextResponse.json({ ok: false, error: 'No settings provided to update.' }, { status: 400 });

  const toSave: Record<string, string> = {};
  for (const [key, val] of entries) {
    if (!ALLOWED_ADMIN_SETTING_KEYS.has(key)) {
      return NextResponse.json({ ok: false, error: `Setting "${key}" is not permitted through this endpoint.` }, { status: 400 });
    }
    const isContentOnly = CONTENT_KEYS_FOR_EDITORS.has(key);
    if (!isContentOnly && !hasPermission(admin.role, 'settings:write')) {
      return NextResponse.json({ ok: false, error: `Your role cannot edit "${key}". Branding, contact, WhatsApp and social settings require Manager Settings access or Super Admin.` }, { status: 403 });
    }

    let sVal = typeof val === 'boolean' ? (val ? 'true' : 'false') : typeof val === 'number' ? String(val) : String(val ?? '');
    const cap = key.startsWith('about_') || key === 'privacy_policy' || key === 'terms_content' ? 120000 : 20000;
    if (sVal.length > cap) {
      return NextResponse.json({ ok: false, error: `Setting "${key}" exceeds the maximum allowed length (${cap} characters).` }, { status: 400 });
    }

    if (COLOUR_KEYS.has(key) && sVal) {
      if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(sVal)) {
        return NextResponse.json({ ok: false, error: `"${key}" must be a valid hex colour (like #0E3B2E).` }, { status: 400 });
      }
    }

    if (key === 'whatsapp_enabled') {
      const on = sVal.toLowerCase() === 'true' || sVal === '1';
      sVal = on ? 'true' : 'false';
    }

    if (IMAGE_URL_KEYS.has(key) && !isSafeUrl(sVal.trim())) {
      return NextResponse.json({ ok: false, error: `Image URL for ${key} must start with https:// or / (local image path).` }, { status: 400 });
    }
    if (SOCIAL_URL_KEYS.has(key) && sVal.trim() && !isSafeUrl(sVal.trim())) {
      return NextResponse.json({ ok: false, error: `Social link for ${key} must be a valid http(s):// URL (or left blank to hide it).` }, { status: 400 });
    }

    if (key === 'maps_embed_url') {
      sVal = sVal.trim();
      if (sVal) {
        if (!sVal.startsWith('https://www.google.com/maps') && !sVal.startsWith('https://maps.google.com')) {
          return NextResponse.json({ ok: false, error: 'Google Maps Embed URL must start with https://www.google.com/maps (use Google Maps → Share → Embed a map → Copy HTML src URL).' }, { status: 400 });
        }
        if (!sVal.includes('output=embed') && !sVal.includes('/embed')) {
          sVal += (sVal.includes('?') ? '&' : '?') + 'output=embed';
        }
      }
    }

    if (key === 'hero_slides') {
      try {
        const parsed = JSON.parse(sVal || '[]');
        if (!Array.isArray(parsed) || parsed.length > 15) throw new Error('slides');
        const clean = parsed.map((s: Record<string, unknown>, i: number) => ({
          id: String(s.id || `hero-${Date.now()}-${i}`).slice(0, 60),
          image: String(s.image || '').slice(0, 500),
          location: String(s.location || '').slice(0, 120),
          caption: String(s.caption || '').slice(0, 220)
        }));
        for (const c of clean) {
          if (!c.image) return NextResponse.json({ ok: false, error: 'Every hero banner slide needs an image URL.' }, { status: 400 });
          if (!isSafeUrl(c.image)) return NextResponse.json({ ok: false, error: 'Hero banner image URLs must start with https:// or /.' }, { status: 400 });
        }
        sVal = JSON.stringify(clean);
      } catch {
        return NextResponse.json({ ok: false, error: 'Invalid hero slides configuration.' }, { status: 400 });
      }
    }

    toSave[key] = sVal;
  }

  setSettingsBulk(toSave);
  logAudit(admin.id, admin.name, 'SETTINGS_UPDATE', 'website_settings', Object.keys(toSave).join(', '), `Updated ${Object.keys(toSave).length} setting(s)`);
  return NextResponse.json({ ok: true, message: 'Settings saved! Customer-facing pages update immediately.' });
}
