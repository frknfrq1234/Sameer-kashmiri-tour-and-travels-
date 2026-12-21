'use client';

import { useState, type FormEvent } from 'react';
import { KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { apiJson } from '../api';
import { Field, useToast } from '../ui';

export function SecurityTab() {
  const { notify } = useToast();
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (newPassword !== confirm) {
      notify('New password and confirmation do not match.', 'error');
      return;
    }
    setBusy(true);
    try {
      const d = await apiJson<{ message?: string }>('/api/admin/account/password', 'POST', { currentPassword, newPassword });
      notify(d.message || 'Your password has been updated.', 'success');
      setCurrent(''); setNew(''); setConfirm('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not change password.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Account Security</h1>
      <p className="mt-1 text-sm text-slate-600">Change your own password. Available to every signed-in admin regardless of role.</p>

      <form onSubmit={submit} className="mt-7 space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-xs text-emerald-900">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
          Changing your password signs out all other browsers/devices using your account. Keep this tab open if you want to stay signed in.
        </div>
        <Field label="Current Password"><input type="password" required autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrent(e.target.value)} className="field-input" /></Field>
        <Field label="New Password" hint="At least 10 characters including letters and numbers."><input type="password" required minLength={10} autoComplete="new-password" value={newPassword} onChange={(e) => setNew(e.target.value)} className="field-input" /></Field>
        <Field label="Confirm New Password"><input type="password" required minLength={10} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field-input" /></Field>
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-bold text-white disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4 text-[#C99A3B]" />} Change My Password
        </button>
      </form>
    </div>
  );
}
