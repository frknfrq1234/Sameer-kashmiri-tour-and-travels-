import { NextResponse } from 'next/server';
import { getDb, queryAll, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { hashPassword } from '@/lib/crypto';
import { adminUserCreateSchema } from '@/lib/validation';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'users:manage');
  if (!gate.ok) return gate.response;
  const users = queryAll('SELECT id, name, email, role, is_active, last_login_at, created_at FROM administrators ORDER BY id ASC');
  return NextResponse.json({
    ok: true,
    users: users.map((u) => ({
      id: Number(u.id), name: String(u.name), email: String(u.email), role: String(u.role),
      isActive: Boolean(u.is_active), lastLoginAt: u.last_login_at ? String(u.last_login_at) : '', createdAt: String(u.created_at)
    }))
  });
}

export async function POST(req: Request) {
  const gate = await requireApiPermission(req, 'users:manage');
  if (!gate.ok) return gate.response;
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = adminUserCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Check fields.' }, { status: 400 });
  const d = parsed.data;

  const existing = getDb().prepare('SELECT id FROM administrators WHERE email = ? COLLATE NOCASE').get(d.email);
  if (existing) return NextResponse.json({ ok: false, error: 'An admin account with this email already exists.' }, { status: 409 });

  const res = getDb()
    .prepare('INSERT INTO administrators (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)')
    .run(d.name, d.email.toLowerCase(), hashPassword(d.password), d.role);
  logAudit(gate.admin.id, gate.admin.name, 'ADMIN_CREATE', 'administrator', Number(res.lastInsertRowid), `${d.email} (${d.role})`);
  return NextResponse.json({ ok: true, message: 'Admin user created.' });
}
