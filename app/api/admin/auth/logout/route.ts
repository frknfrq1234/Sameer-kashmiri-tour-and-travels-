import { NextResponse } from 'next/server';
import { destroyCurrentSession, getSessionUser, isSameOrigin } from '@/lib/auth';
import { logAudit } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!isSameOrigin(req)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const user = await getSessionUser();
  await destroyCurrentSession();
  if (user) logAudit(user.id, user.name, 'LOGOUT', 'session', user.id, 'Signed out');
  return NextResponse.json({ ok: true });
}
