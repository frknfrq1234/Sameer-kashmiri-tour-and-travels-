'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { UserPlus, Pencil, KeyRound, Shield, Loader2 } from 'lucide-react';
import { ROLE_LABELS, type AdminRole } from '@/lib/permissions';
import { apiJson, friendlyDateTime } from '../api';
import { Field, Modal, Spinner, useToast } from '../ui';

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string;
  createdAt: string;
}

export function UsersTab({ currentAdminId }: { currentAdminId: number }) {
  const { notify } = useToast();
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserRow | null>(null);
  const [newForm, setNewForm] = useState({ name: '', email: '', password: '', role: 'MANAGER' as AdminRole });
  const [editForm, setEditForm] = useState({ name: '', role: 'MANAGER' as AdminRole, isActive: true });
  const [pwTarget, setPwTarget] = useState<AdminUserRow | null>(null);
  const [newPw, setNewPw] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ users: AdminUserRow[] }>('/api/admin/users');
      setUsers(d.users || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load users.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  async function createUser(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await apiJson('/api/admin/users', 'POST', newForm);
      notify('New admin user created.', 'success');
      setAddOpen(false);
      setNewForm({ name: '', email: '', password: '', role: 'MANAGER' });
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not create user.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function saveUser(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (!editForm.isActive && editing.id === currentAdminId) {
      notify('You cannot deactivate your own account.', 'error');
      return;
    }
    setBusy(true);
    try {
      await apiJson(`/api/admin/users/${editing.id}`, 'PATCH', editForm);
      notify('Admin user updated.', 'success');
      setEditing(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword(e: FormEvent) {
    e.preventDefault();
    if (!pwTarget) return;
    setBusy(true);
    try {
      await apiJson(`/api/admin/users/${pwTarget.id}`, 'PATCH', { newPassword: newPw });
      notify(`Password reset for ${pwTarget.name}. They will need to log in again.`, 'success');
      setPwTarget(null);
      setNewPw('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Reset failed.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Admin Users &amp; Roles</h1>
          <p className="mt-1 text-sm text-slate-600">Only Super Administrators can add, edit, deactivate or reset passwords of admin accounts.</p>
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-bold text-white hover:bg-[#0a2c22]">
          <UserPlus className="h-4 w-4 text-[#C99A3B]" /> Add Admin User
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-purple-200 bg-purple-50/70 p-4">
          <p className="text-xs font-bold text-purple-900">{ROLE_LABELS.SUPER_ADMIN}</p>
          <p className="mt-1 text-xs leading-relaxed text-purple-900/80">Full access: everything including branding, WhatsApp, SMTP, users and backups.</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <p className="text-xs font-bold text-emerald-900">{ROLE_LABELS.MANAGER}</p>
          <p className="mt-1 text-xs leading-relaxed text-emerald-900/80">Bookings &amp; enquiries (no delete), catalog CRUD, content, media (incl. delete). No settings or SMTP access.</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <p className="text-xs font-bold text-amber-900">{ROLE_LABELS.EDITOR}</p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900/80">Content &amp; catalog editing, legends, FAQs, testimonials, blog &amp; uploading media. Cannot view bookings, WhatsApp or branding.</p>
        </div>
      </div>

      {loading ? <Spinner label="Loading admin users…" /> : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <tr><th className="px-4 py-3">Admin</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Last Login</th><th className="px-4 py-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{u.name} {u.id === currentAdminId && <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] text-emerald-800">You</span>}</p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${u.role === 'SUPER_ADMIN' ? 'bg-purple-100 text-purple-800' : u.role === 'MANAGER' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        <Shield className="h-2.5 w-2.5" /> {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`font-bold ${u.isActive ? 'text-emerald-700' : 'text-red-600'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">{u.lastLoginAt ? friendlyDateTime(u.lastLoginAt) : 'Never logged in'}</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button type="button" onClick={() => { setEditForm({ name: u.name, role: u.role, isActive: u.isActive }); setEditing(u); }} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-200"><Pencil className="h-3 w-3" /> Edit</button>
                        <button type="button" onClick={() => { setPwTarget(u); setNewPw(''); }} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 font-bold text-amber-800 hover:bg-amber-100"><KeyRound className="h-3 w-3" /> Reset Password</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Create Admin User">
        <form onSubmit={createUser} className="space-y-4">
          <Field label="Full Name *"><input value={newForm.name} onChange={(e) => setNewForm({ ...newForm, name: e.target.value })} required className="field-input" /></Field>
          <Field label="Email Address (login username) *"><input type="email" value={newForm.email} onChange={(e) => setNewForm({ ...newForm, email: e.target.value })} required className="field-input" /></Field>
          <Field label="Initial Password" hint="Minimum 10 characters, including at least one letter and one number."><input type="password" value={newForm.password} onChange={(e) => setNewForm({ ...newForm, password: e.target.value })} required minLength={10} className="field-input font-mono" /></Field>
          <Field label="Role">
            <select value={newForm.role} onChange={(e) => setNewForm({ ...newForm, role: e.target.value as AdminRole })} className="field-input">
              <option value="MANAGER">{ROLE_LABELS.MANAGER}</option>
              <option value="EDITOR">{ROLE_LABELS.EDITOR}</option>
              <option value="SUPER_ADMIN">{ROLE_LABELS.SUPER_ADMIN}</option>
            </select>
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">Cancel</button>
            <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-2 text-xs font-bold text-white disabled:opacity-60">{busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Create User</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit Admin · ${editing?.email || ''}`}>
        <form onSubmit={saveUser} className="space-y-4">
          <Field label="Full Name"><input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required className="field-input" /></Field>
          <Field label="Role">
            <select value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value as AdminRole })} className="field-input">
              <option value="SUPER_ADMIN">{ROLE_LABELS.SUPER_ADMIN}</option>
              <option value="MANAGER">{ROLE_LABELS.MANAGER}</option>
              <option value="EDITOR">{ROLE_LABELS.EDITOR}</option>
            </select>
          </Field>
          {editing && editing.id === currentAdminId ? (
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">This is your own account — you cannot deactivate yourself here.</p>
          ) : (
            <label className="flex items-center gap-3 text-xs font-bold text-slate-700">
              <input type="checkbox" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} className="h-4 w-4 accent-emerald-700" /> Account Active (can log in)
            </label>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">Cancel</button>
            <button type="submit" disabled={busy} className="rounded-xl bg-[#0E3B2E] px-5 py-2 text-xs font-bold text-white">Save Changes</button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(pwTarget)} onClose={() => setPwTarget(null)} title={`Reset Password · ${pwTarget?.name || ''}`}>
        <form onSubmit={resetPassword} className="space-y-4">
          <Field label="New Password" hint="At least 10 characters with letters and numbers. All existing sessions of this user will be signed out.">
            <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required minLength={10} className="field-input font-mono" autoComplete="new-password" />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setPwTarget(null)} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">Cancel</button>
            <button type="submit" disabled={busy} className="rounded-xl bg-[#0E3B2E] px-5 py-2 text-xs font-bold text-white">Reset Password</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
