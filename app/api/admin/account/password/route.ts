import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { hashPassword, verifyPassword, sha256 } from '@/lib/crypto';
import { SESSION_COOKIE } from '@/lib/auth';
import { changePasswordSchema } from '@/lib/validation';
import { logAudit } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const gate = await requireApiPermission(req, 'security:own');
  if (!gate.ok) return gate.response;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 }); }
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Check your new password.' }, { status: 400 });

  const row = getDb().prepare('SELECT password_hash FROM administrators WHERE id = ?').get(gate.admin.id) as { password_hash: string } | undefined;
  if (!row || !verifyPassword(parsed.data.currentPassword, row.password_hash)) {
    return NextResponse.json({ ok: false, error: 'Your current password is incorrect.' }, { status: 400 });
  }

  getDb().prepare("UPDATE administrators SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(hashPassword(parsed.data.newPassword), gate.admin.id);

  // Revoke other sessions of this user while keeping current session alive
  const cookieHeader = req.headers.get('cookie') || '';
  const cookiePair = cookieHeader.split(';').map((c) => c.trim()).find((c) => c.startsWith(SESSION_COOKIE + '='));
  const rawToken = cookiePair ? decodeURIComponent(cookiePair.split('=')[1]).split('.')[0] : '';
  if (rawToken) {
    getDb().prepare('DELETE FROM admin_sessions WHERE admin_id = ? AND token_hash != ?').run(gate.admin.id, sha256(rawToken));
  } else {
    getDb().prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(gate.admin.id);
  }

  logAudit(gate.admin.id, gate.admin.name, 'OWN_PASSWORD_CHANGE', 'administrator', gate.admin.id, 'User changed own password');
  return NextResponse.json({ ok: true, message: 'Your password has been updated securely. Other logged-in sessions were signed out.' });
}
