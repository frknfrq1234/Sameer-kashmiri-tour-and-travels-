'use client';

import { useState, Suspense, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail, Loader2, AlertCircle, ShieldCheck, Sparkles } from 'lucide-react';

function LoginFormInner({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Sign in failed. Please check your details and try again.');
        setLoading(false);
        return;
      }
      const from = searchParams.get('next') || searchParams.get('from') || '';
      const target = from.startsWith('/admin') && !from.startsWith('//') ? from : '/admin';
      router.replace(target);
      router.refresh();
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8 text-center lg:text-left">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0E3B2E] text-[#C99A3B] shadow-lg lg:mx-0">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Admin Panel Sign In</h2>
        <p className="mt-2 text-sm text-slate-600">Sign in to manage SAMEER KASHMIRI TOUR &amp; TRAVELS</p>
      </div>

      {error && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8">
        <div className="mb-5">
          <label htmlFor="admin-email" className="field-label">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="field-input pl-10 py-3"
            />
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="admin-password" className="field-label">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="field-input pl-10 pr-11 py-3"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-2.5 rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0E3B2E] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-[#0b2f25] disabled:opacity-60"
        >
          {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing you in…</> : <><ShieldCheck className="h-4 w-4 text-[#C99A3B]" /> Sign In Securely</>}
        </button>
      </form>

      {demoMode && (
        <div className="mt-6 rounded-2xl border border-amber-300/70 bg-amber-50/90 p-5 text-xs leading-relaxed text-amber-950">
          <p className="flex items-center gap-1.5 font-bold text-amber-900">
            <Sparkles className="h-3.5 w-3.5" /> Demo Mode Enabled
          </p>
          <p className="mt-1.5">For local testing and review only. Turn <code className="rounded bg-amber-200/60 px-1 font-mono">ADMIN_DEMO_MODE=false</code> in production to hide this box.</p>
          <div className="mt-2.5 space-y-1 rounded-xl bg-white/80 p-3 font-mono text-[11px]">
            <div><strong>Email:</strong> admin@sameerkashmiri.com</div>
            <div><strong>Password:</strong> SameerAdmin@2026</div>
          </div>
          <button
            type="button"
            onClick={() => { setEmail('admin@sameerkashmiri.com'); setPassword('SameerAdmin@2026'); setError(''); }}
            className="mt-3 w-full rounded-xl bg-amber-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-amber-800"
          >
            Fill Demo Credentials
          </button>
          <p className="mt-2 text-[10px] text-amber-900/75">If you changed the admin password after first install, enter your new password instead of the seeded demo password.</p>
        </div>
      )}

      <p className="mt-6 text-center text-[11px] text-slate-500">
        Forgot your password? Sign in with another Super Administrator account to reset it from Users, or reset directly in your local database.
      </p>
    </div>
  );
}

export function AdminLoginForm({ demoMode }: { demoMode: boolean }) {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Loading sign-in form…</div>}>
      <LoginFormInner demoMode={demoMode} />
    </Suspense>
  );
}
