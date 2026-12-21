import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`track:${ip}`, 180, 5 * 60 * 1000);
  if (!rl.ok) return new NextResponse(null, { status: 204 });

  try {
    const body = await req.json();
    const path = typeof body?.path === 'string' ? body.path.slice(0, 200) : '';
    if (!path.startsWith('/') || path.startsWith('/admin') || path.startsWith('/api') || path.startsWith('/uploads')) {
      return new NextResponse(null, { status: 204 });
    }
    const ua = (req.headers.get('user-agent') || '').toLowerCase();
    if (/bot|crawl|spider|slurp/.test(ua)) return new NextResponse(null, { status: 204 });

    getDb().prepare('INSERT INTO site_events (type, path, label, created_at) VALUES (?, ?, ?, ?)').run('page_view', path, 'public-page-view', Date.now());
  } catch {
    // Beacon is best-effort only
  }
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
