import { NextResponse } from 'next/server';
import { getDb, queryOne, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { hashPassword } from '@/lib/crypto';
import { isAdminRole } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiPermission(req, 'users:manage');
  if (!gate.ok) return gate.response;
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  const target = queryOne('SELECT id, name, email, role, is_active FROM administrators WHERE id = ?', id);
  if (!target) return NextResponse.json({ ok: false, error: 'Admin user not found.' }, { status: 404 });

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }

  const nextRole = body.role !== undefined ? String(body.role) : String(target.role);
  if (!isAdminRole(nextRole)) return NextResponse.json({ ok: false, error: 'Role must be SUPER_ADMIN, MANAGER or EDITOR.' }, { status: 400 });

  const nextActive = body.isActive !== undefined ? (body.isActive ? 1 : 0) : Number(target.is_active);

  if (id === gate.admin.id && nextActive === 0) {
    return NextResponse.json({ ok: false, error: 'You cannot deactivate your own account while logged in.' }, { status: 400 });
  }
  if (target.role === 'SUPER_ADMIN' && (nextRole !== 'SUPER_ADMIN' || nextActive === 0)) {
    const others = (getDb().prepare("SELECT COUNT(*) AS c FROM administrators WHERE role = 'SUPER_ADMIN' AND is_active = 1 AND id != ?").get(id) as { c: number }).c;
    if (others === 0) {
      return NextResponse.json({ ok: false, error: 'At least one active Super Administrator must always remain.' }, { status: 400 });
    }
  }

  let nextHash = '';
  if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
    const pw = body.newPassword;
    if (pw.length < 10 || !/[A-Za-z]/.test(pw) || !/\d/.test(pw)) {
      return NextResponse.json({ ok: false, error: 'New password must be at least 10 characters and include letters and numbers.' }, { status: 400 });
    }
    nextHash = hashPassword(pw);
  }

  const db = getDb();
  if (nextHash) {
    db.prepare("UPDATE administrators SET name = ?, role = ?, is_active = ?, password_hash = ?, updated_at = datetime('now') WHERE id = ?")
      .run(String(body.name || target.name).slice(0, 100), nextRole, nextActive, nextHash, id);
    db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(id);
  } else {
    db.prepare("UPDATE administrators SET name = ?, role = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?")
      .run(String(body.name || target.name).slice(0, 100), nextRole, nextActive, id);
    if (nextActive === 0) db.prepare('DELETE FROM admin_sessions WHERE admin_id = ?').run(id);
  }

  logAudit(gate.admin.id, gate.admin.name, 'ADMIN_UPDATE', 'administrator', id, `role=${nextRole} active=${nextActive} pwChanged=${Boolean(nextHash)}`);
  return NextResponse.json({ ok: true, message: 'Admin account updated.' });
}
