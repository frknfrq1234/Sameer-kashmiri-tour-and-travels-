import { NextResponse } from 'next/server';
import { getDb, logAudit } from '@/lib/db';
import { verifyPassword, hashPassword } from '@/lib/crypto';
import { createSessionForAdmin, cookieOptionsFor, SESSION_COOKIE, isSameOrigin } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { isAdminRole } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

const DUMMY_HASH = hashPassword('timing-safe-placeholder-password-123');

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Cross-origin request rejected.' }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`admin-login:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: `Too many login attempts. Please wait ${Math.ceil(rl.retryAfterSeconds / 60)} minute(s) before trying again.` },
      { status: 429 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid login request.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';

  if (!email || !password) {
    return NextResponse.json({ ok: false, error: 'Please enter both email address and password.' }, { status: 400 });
  }

  const db = getDb();
  const admin = db.prepare('SELECT id, name, email, role, password_hash, is_active FROM administrators WHERE email = ? COLLATE NOCASE LIMIT 1').get(email) as
    | { id: number; name: string; email: string; role: string; password_hash: string; is_active: number }
    | undefined;

  const valid = verifyPassword(password, admin ? admin.password_hash : DUMMY_HASH);
  if (!admin || !valid || !admin.is_active || !isAdminRole(admin.role)) {
    logAudit(null, 'unauthenticated', 'LOGIN_FAILED', 'session', '', `Failed login attempt for ${email}`);
    return NextResponse.json({ ok: false, error: 'Invalid email address or password (or account is inactive).' }, { status: 401 });
  }

  db.prepare("UPDATE administrators SET last_login_at = datetime('now') WHERE id = ?").run(admin.id);
  const token = createSessionForAdmin(admin.id, req);
  logAudit(admin.id, admin.name, 'LOGIN_SUCCESS', 'session', admin.id, 'Signed into admin dashboard');

  const res = NextResponse.json({
    ok: true,
    user: { id: admin.id, name: admin.name, email: admin.email, role: admin.role }
  });
  res.cookies.set(SESSION_COOKIE, token, cookieOptionsFor(req));
  res.headers.set('Cache-Control', 'private, no-store, max-age=0');
  return res;
}
