'use client';

import { useCallback, useEffect, useState } from 'react';
import { Database, Download, GitBranch, GitCommit, Lock, Loader2, History, RefreshCw, AlertTriangle } from 'lucide-react';
import { apiJson, downloadBlob, friendlyDateTime } from '../api';
import { Spinner, useToast } from '../ui';

interface GitInfo {
  git: { branch: string; commit: string; commitDate: string; uncommittedFiles: number; pushEnabledByEnv: boolean };
  auditLogs: { id: number; admin_name: string; action: string; entity: string; entity_id: string; detail: string; created_at: string }[];
}

export function DeveloperTab() {
  const { notify } = useToast();
  const [data, setData] = useState<GitInfo | null>(null);
  const [logs, setLogs] = useState<GitInfo['auditLogs']>([]);
  const [loading, setLoading] = useState(true);
  const [backingUp, setBackingUp] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<GitInfo>('/api/admin/developer/git');
      setData(d);
      setLogs(d.auditLogs || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load developer info.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  async function downloadBackup() {
    setBackingUp(true);
    try {
      const res = await fetch('/api/admin/backup', { credentials: 'same-origin' });
      if (!res.ok) {
        const j = await res.json().catch(() => ({ error: 'Backup download failed.' }));
        throw new Error(j.error || 'Backup failed.');
      }
      const blob = await res.blob();
      downloadBlob(blob, `sameer-travels-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.sqlite`);
      notify('Database backup downloaded! Keep this .sqlite file safe.', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Backup failed.', 'error');
    } finally {
      setBackingUp(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Developer &amp; Backup</h1>
        <p className="mt-1 text-sm text-slate-600">Database backups, read-only repository status and security audit trail (Super Administrator only).</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#0E3B2E]"><Database className="h-6 w-6" /></div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Database Backup (SQLite)</h2>
              <p className="text-xs text-slate-500">Creates a clean, consistent snapshot using SQLite VACUUM INTO.</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Your backup contains all bookings, package prices, destinations, hero slides, blog posts, page copy and settings. Download backups regularly and store them offline.
          </p>
          <button type="button" disabled={backingUp} onClick={() => void downloadBackup()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
            {backingUp ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4 text-[#C99A3B]" />} Download Full Database Backup (.sqlite)
          </button>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><GitBranch className="h-6 w-6" /></div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Code Repository Status (Read-Only)</h2>
              <p className="text-xs text-slate-500">View-only info — never modifies source files.</p>
            </div>
          </div>

          {loading || !data ? <div className="py-6 text-center text-xs text-slate-400">Checking git…</div> : (
            <dl className="mt-4 space-y-2 text-xs">
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><dt className="font-semibold text-slate-500">Current Branch</dt><dd className="font-mono font-bold text-slate-900">{data.git.branch}</dd></div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><dt className="font-semibold text-slate-500">Last Commit</dt><dd className="font-mono font-bold text-slate-900">{data.git.commit ? data.git.commit.slice(0, 12) + '…' : '—'}</dd></div>
              {data.git.commitDate && <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><dt className="font-semibold text-slate-500">Commit Date</dt><dd className="text-slate-700">{data.git.commitDate.slice(0, 10)}</dd></div>}
            </dl>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" disabled title="Disabled: the running website never pushes code changes to GitHub. Use git locally when developing." className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl bg-slate-200 px-5 py-3 text-sm font-bold text-slate-500 opacity-80">
              <Lock className="h-4 w-4" /> Push to GitHub (Disabled)
            </button>
            <span className="flex items-center gap-1 text-[11px] text-slate-500"><AlertTriangle className="h-3.5 w-3.5 text-amber-500" /> Admin edits live in SQLite, not Git.</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">Live content changes are stored in <code className="font-mono">data/site.db</code>. They do not modify code files or trigger Git pushes — so your server cannot overwrite your live settings.</p>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]"><History className="h-5 w-5 text-gold" /> Recent Admin Audit Logs</h2>
          <button type="button" onClick={() => void load()} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-200"><RefreshCw className="h-3.5 w-3.5" /> Refresh</button>
        </div>
        {loading ? <Spinner /> : logs.length === 0 ? (
          <p className="p-8 text-center text-xs text-slate-500">No admin activity logged yet.</p>
        ) : (
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr><th className="px-4 py-3">When</th><th className="px-4 py-3">Admin</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Entity</th><th className="px-4 py-3">Detail</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">{friendlyDateTime(l.created_at)}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{l.admin_name}</td>
                    <td className="px-4 py-2.5"><span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700">{l.action}</span></td>
                    <td className="px-4 py-2.5 text-slate-600">{l.entity} {l.entity_id}</td>
                    <td className="max-w-xs truncate px-4 py-2.5 text-slate-500" title={l.detail}>{l.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-[11px] text-slate-400 flex items-center gap-1.5"><GitCommit className="h-3.5 w-3.5" /> Admin API routes require signed-in same-origin sessions and enforce role permissions on every request.</p>
    </div>
  );
}
