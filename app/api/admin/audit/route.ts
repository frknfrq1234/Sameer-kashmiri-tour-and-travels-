import { NextResponse } from 'next/server';
import { requireApiPermission } from '@/lib/auth';
import { queryAll } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'github:manage');
  if (!gate.ok) return gate.response;
  const logs = queryAll('SELECT id, admin_name, action, entity, entity_id, detail, created_at FROM audit_logs ORDER BY id DESC LIMIT 150');
  return NextResponse.json({ ok: true, logs });
}
