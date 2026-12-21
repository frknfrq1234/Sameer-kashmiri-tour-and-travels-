import { execFileSync } from 'node:child_process';
import { NextResponse } from 'next/server';
import { requireApiPermission } from '@/lib/auth';
import { queryAll } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'github:manage');
  if (!gate.ok) return gate.response;

  const runGit = (args: string[]) => {
    try {
      return execFileSync('git', args, {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 4000,
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
    } catch {
      return '';
    }
  };

  const branch = runGit(['branch', '--show-current']) || '(detached)';
  const commit = runGit(['rev-parse', 'HEAD']);
  const commitDate = runGit(['log', '-1', '--format=%cI']);
  const uncommittedCountStr = runGit(['status', '--short']);
  const uncommittedFiles = uncommittedCountStr ? uncommittedCountStr.split('\n').filter(Boolean).length : 0;

  const auditLogs = queryAll('SELECT id, admin_name, action, entity, entity_id, detail, created_at FROM audit_logs ORDER BY id DESC LIMIT 30');

  return NextResponse.json({
    ok: true,
    git: {
      branch,
      commit,
      commitDate,
      uncommittedFiles,
      pushEnabledByEnv: false
    },
    auditLogs
  });
}
