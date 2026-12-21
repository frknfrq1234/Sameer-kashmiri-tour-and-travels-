import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { getDb, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // github:manage is restricted to SUPER_ADMIN in permissions.ts — protects DB backups containing bookings
  const gate = await requireApiPermission(req, 'github:manage');
  if (!gate.ok) return gate.response;

  const db = getDb();
  const rand = crypto.randomBytes(8).toString('hex');
  const tmpPath = path.join(os.tmpdir(), `sk-backup-${rand}.sqlite`);

  try {
    try { db.exec('PRAGMA wal_checkpoint(TRUNCATE)'); } catch {}
    db.prepare('VACUUM INTO ?').run(tmpPath);
    const data = fs.readFileSync(tmpPath);
    logAudit(gate.admin.id, gate.admin.name, 'DB_BACKUP', 'database', '', 'Downloaded full SQLite backup snapshot');
    return new Response(new Uint8Array(data), {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="sameer-travels-backup-${new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16)}.sqlite"`,
        'Cache-Control': 'private, no-store'
      }
    });
  } catch (e) {
    return Response.json({ ok: false, error: e instanceof Error ? e.message : 'Backup failed.' }, { status: 500 });
  } finally {
    try { if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath); } catch {}
  }
}
