import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDb, logAudit } from './db';
import { hmacSign, randomToken, sha256, verifyHmac } from './crypto';
import { hasPermission, isAdminRole, type Permission } from './permissions';

export const SESSION_COOKIE = 'sk_admin_session';
export const SESSION_DAYS = 7;

export interface SessionAdmin {
  id: number;
  name: string;
  email: string;
  role: string;
}

export function isSameOrigin(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const origin = req.headers.get('origin');
  if (!origin) return true; // Server-to-server / curl calls (still require valid session cookie + permission)
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwarded = (req.headers.get('x-forwarded-host') || '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
    const hostHeader = (req.headers.get('host') || '').toLowerCase();
    const urlHost = new URL(req.url).host.toLowerCase();
    return originHost === hostHeader || originHost === urlHost || forwarded.includes(originHost);
  } catch {
    return false;
  }
}

export function createSessionForAdmin(adminId: number, req: Request): string {
  const db = getDb();
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(Date.now());
  db.prepare('INSERT INTO admin_sessions (token_hash, admin_id, expires_at, ip, user_agent) VALUES (?, ?, ?, ?, ?)').run(
    tokenHash,
    adminId,
    expiresAt,
    (req.headers.get('x-forwarded-for') || '').split(',')[0].trim().slice(0, 64),
    (req.headers.get('user-agent') || '').slice(0, 240)
  );
  return `${token}.${hmacSign(token)}`;
}

export function cookieOptionsFor(req: Request) {
  const isHttps = req.url.startsWith('https:') || (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim() === 'https';
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: isHttps,
    path: '/',
    maxAge: SESSION_DAYS * 24 * 60 * 60
  };
}

export async function getSessionUser(): Promise<SessionAdmin | null> {
  try {
    const store = await cookies();
    const raw = store.get(SESSION_COOKIE)?.value;
    if (!raw) return null;
    const dotIdx = raw.indexOf('.');
    if (dotIdx <= 0) return null;
    const token = raw.slice(0, dotIdx);
    const sig = raw.slice(dotIdx + 1);
    if (!verifyHmac(token, sig)) return null;

    const db = getDb();
    const row = db
      .prepare(`
        SELECT a.id, a.name, a.email, a.role, s.expires_at
        FROM admin_sessions s
        JOIN administrators a ON a.id = s.admin_id
        WHERE s.token_hash = ? AND a.is_active = 1
      `)
      .get(sha256(token)) as { id: number; name: string; email: string; role: string; expires_at: number } | undefined;

    if (!row || row.expires_at <= Date.now() || !isAdminRole(row.role)) return null;
    return { id: row.id, name: row.name, email: row.email, role: row.role };
  } catch {
    return null;
  }
}

export async function destroyCurrentSession() {
  try {
    const store = await cookies();
    const raw = store.get(SESSION_COOKIE)?.value;
    if (raw && raw.includes('.')) {
      const token = raw.slice(0, raw.indexOf('.'));
      getDb().prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(sha256(token));
    }
    store.delete(SESSION_COOKIE);
  } catch {
    // ignore
  }
}

export async function requireAnyPermission(
  req: Request,
  permissions: Permission[]
): Promise<{ ok: true; admin: SessionAdmin } | { ok: false; response: NextResponse }> {
  if (!isSameOrigin(req)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Cross-origin request blocked for security reasons.' }, { status: 403 })
    };
  }
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 })
    };
  }
  if (!permissions.some((p) => hasPermission(user.role, p))) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'You do not have permission for this action.' }, { status: 403 })
    };
  }
  return { ok: true, admin: user };
}

export async function requireApiPermission(
  req: Request,
  permission: Permission
): Promise<{ ok: true; admin: SessionAdmin } | { ok: false; response: NextResponse }> {
  if (!isSameOrigin(req)) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Cross-origin request blocked for security reasons.' }, { status: 403 })
    };
  }
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Your session has expired. Please sign in again.' }, { status: 401 })
    };
  }
  if (!hasPermission(user.role, permission)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Your role does not have permission to perform this action. Contact a Super Administrator if you need access.' },
        { status: 403 }
      )
    };
  }
  return { ok: true, admin: user };
}

export function writeAudit(admin: SessionAdmin, action: string, entity: string, entityId: string | number = '', detail = '') {
  logAudit(admin.id, admin.name, action, entity, entityId, detail);
}

export { getDb, writeAudit as logAdminAudit };
export { NextRequest };
