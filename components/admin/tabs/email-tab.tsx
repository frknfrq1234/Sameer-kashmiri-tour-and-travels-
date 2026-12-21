'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Mail, Save, Loader2, Send, CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { apiJson } from '../api';
import { Field, Spinner, Toggle, useToast } from '../ui';

interface EmailForm {
  businessEmail: string; notificationEmail: string; fromEmail: string; fromName: string;
  smtpHost: string; smtpPort: number; smtpSecure: boolean; smtpUser: string;
  hasSmtpPassword: boolean; smtpFromEnv: boolean;
  customerSubject: string; customerBody: string; adminSubject: string; adminBody: string;
  bookingConfirmationMessage: string; autoReplyEnabled: boolean; notifyAdminEnabled: boolean;
}

interface TestResponse {
  ok: boolean; configured: boolean; sent: boolean; previewOnly: boolean; message: string;
  preview?: { to: string; subject: string; body: string };
}

export function EmailTab() {
  const { notify } = useToast();
  const [form, setForm] = useState<EmailForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [pwdInput, setPwdInput] = useState('');
  const [testTo, setTestTo] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestResponse | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await apiJson<{ emailSettings: EmailForm }>('/api/admin/email');
      setForm(d.emailSettings);
      setTestTo(d.emailSettings.notificationEmail || d.emailSettings.businessEmail || '');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load email settings.', 'error');
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const payload = {
        businessEmail: form.businessEmail, notificationEmail: form.notificationEmail,
        fromEmail: form.fromEmail, fromName: form.fromName, smtpHost: form.smtpHost,
        smtpPort: Number(form.smtpPort), smtpSecure: form.smtpSecure, smtpUser: form.smtpUser,
        newSmtpPassword: pwdInput, customerSubject: form.customerSubject, customerBody: form.customerBody,
        adminSubject: form.adminSubject, adminBody: form.adminBody,
        bookingConfirmationMessage: form.bookingConfirmationMessage,
        autoReplyEnabled: form.autoReplyEnabled, notifyAdminEnabled: form.notifyAdminEnabled
      };
      const res = await apiJson<{ message?: string }>('/api/admin/email', 'PUT', payload);
      notify(res.message || 'Email settings saved!', 'success');
      setPwdInput('');
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function sendTest() {
    setTesting(true);
    setTestResult(null);
    try {
      // Send whatever has been entered (even unsaved values for testing? Server tests saved settings — tell user to save first).
      const res = await fetch('/api/admin/email/test', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient: testTo })
      });
      const data: TestResponse = await res.json();
      setTestResult(data);
      if (data.sent) notify('Test email sent for real via SMTP!', 'success');
    } catch (err) {
      setTestResult({ ok: false, configured: true, sent: false, previewOnly: false, message: err instanceof Error ? err.message : 'Test request failed.' });
    } finally {
      setTesting(false);
    }
  }

  if (!form) return <Spinner label="Loading email & SMTP settings…" />;

  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Email &amp; SMTP Configuration</h1>
      <p className="mt-1 text-sm text-slate-600">Send automatic booking notifications to your team and confirmation emails to guests using your own SMTP mailbox or provider.</p>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
        <div>
          <p className="font-bold">How SMTP Passwords Stay Safe</p>
          <p className="mt-1">Passwords are encrypted before saving in the database and are <strong>never</strong> returned to your browser in plain text. Leave the password field empty when saving to keep your existing saved password.</p>
          <p className="mt-1">Tip: Save your SMTP settings first, then click “Send Test Email” below to test the saved connection.</p>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">1. SMTP Server Settings</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="SMTP Host" className="sm:col-span-2" hint="Example: smtp.gmail.com or smtp.hostinger.com">
            <input value={form.smtpHost} onChange={(e) => setForm({ ...form, smtpHost: e.target.value })} placeholder="smtp.example.com" className="field-input font-mono" />
          </Field>
          <Field label="SMTP Port">
            <input type="number" min={1} max={65535} value={form.smtpPort} onChange={(e) => setForm({ ...form, smtpPort: Number(e.target.value) })} className="field-input font-mono" />
          </Field>
          <Field label="SMTP Username / Login Email">
            <input value={form.smtpUser} onChange={(e) => setForm({ ...form, smtpUser: e.target.value })} className="field-input font-mono" autoComplete="off" />
          </Field>
          <Field
            label="New SMTP Password / App Password"
            hint={form.hasSmtpPassword ? '● A password is currently saved. Leave blank to keep it unchanged.' : '○ No password saved yet.'}
          >
            <input type="password" value={pwdInput} onChange={(e) => setPwdInput(e.target.value)} placeholder={form.hasSmtpPassword ? '•••••••• (keep existing)' : 'Enter app password'} autoComplete="new-password" className="field-input font-mono" />
          </Field>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-3 text-xs font-bold text-slate-700">
              <Toggle checked={form.smtpSecure} onChange={(v) => setForm({ ...form, smtpSecure: v, smtpPort: v ? 465 : form.smtpPort === 465 ? 587 : form.smtpPort })} label="Use SSL/TLS port 465" />
              SSL / TLS (port 465)
            </label>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">2. Sending Addresses &amp; Notifications</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="From Email Address" hint="Must match your SMTP account or allowed sending domain."><input type="email" value={form.fromEmail} onChange={(e) => setForm({ ...form, fromEmail: e.target.value })} className="field-input" /></Field>
            <Field label="From Sender Name"><input value={form.fromName} onChange={(e) => setForm({ ...form, fromName: e.target.value })} className="field-input" /></Field>
            <Field label="Business Email (for booking enquiries)"><input type="email" value={form.businessEmail} onChange={(e) => setForm({ ...form, businessEmail: e.target.value })} className="field-input" /></Field>
            <Field label="Notification Email (receives booking alerts)"><input type="email" value={form.notificationEmail} onChange={(e) => setForm({ ...form, notificationEmail: e.target.value })} className="field-input" /></Field>
          </div>
          <div className="mt-4 flex flex-wrap gap-8 rounded-2xl bg-slate-50 p-4">
            <label className="flex items-center gap-3 text-xs font-bold text-slate-700"><Toggle checked={form.autoReplyEnabled} onChange={(v) => setForm({ ...form, autoReplyEnabled: v })} label="Send auto-reply to customer" /> Send confirmation email to guest</label>
            <label className="flex items-center gap-3 text-xs font-bold text-slate-700"><Toggle checked={form.notifyAdminEnabled} onChange={(v) => setForm({ ...form, notifyAdminEnabled: v })} label="Email admin on new booking" /> Email team on new booking</label>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">3. Email Templates &amp; On-Screen Message</h2>
          <p className="mb-4 text-xs text-slate-500">Placeholders you can use in templates: <code className="font-mono">{'{{name}}'}</code>, <code className="font-mono">{'{{reference}}'}</code>, <code className="font-mono">{'{{package}}'}</code>, <code className="font-mono">{'{{dates}}'}</code></p>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Guest Confirmation Subject"><input value={form.customerSubject} onChange={(e) => setForm({ ...form, customerSubject: e.target.value })} className="field-input" /></Field>
              <Field label="Admin Notification Subject"><input value={form.adminSubject} onChange={(e) => setForm({ ...form, adminSubject: e.target.value })} className="field-input" /></Field>
            </div>
            <Field label="Guest Confirmation Body"><textarea value={form.customerBody} onChange={(e) => setForm({ ...form, customerBody: e.target.value })} rows={5} className="field-input text-xs" /></Field>
            <Field label="Admin Notification Body"><textarea value={form.adminBody} onChange={(e) => setForm({ ...form, adminBody: e.target.value })} rows={5} className="field-input text-xs" /></Field>
            <Field label="Booking Confirmation Message on Website (shown after form submission)" hint="Also note: bookings are always saved in the database even if SMTP is not configured!">
              <textarea value={form.bookingConfirmationMessage} onChange={(e) => setForm({ ...form, bookingConfirmationMessage: e.target.value })} rows={3} className="field-input" />
            </Field>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-7 py-3 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#C99A3B]" />} Save Email Settings
          </button>
        </div>
      </form>

      {/* Test Email */}
      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]"><Mail className="h-5 w-5 text-gold" /> Test Email Delivery</h2>
        <p className="mt-1 text-xs text-slate-500">Tests the <strong>saved</strong> SMTP settings. If SMTP is not set up yet, we clearly show an on-screen preview and tell you NO email was sent.</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} placeholder="Where should we send the test email?" className="field-input flex-1" aria-label="Test recipient email" />
          <button type="button" disabled={testing || !testTo.includes('@')} onClick={() => void sendTest()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-50">
            {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4 text-[#C99A3B]" />} Send Test Email
          </button>
        </div>

        {testResult && (
          <div className={`mt-5 rounded-2xl border p-5 ${testResult.sent ? 'border-emerald-300 bg-emerald-50' : testResult.previewOnly ? 'border-amber-300 bg-amber-50' : 'border-red-300 bg-red-50'}`}>
            <div className="flex items-start gap-3">
              {testResult.sent ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : testResult.previewOnly ? <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />}
              <div className="flex-1">
                <p className={`text-sm font-bold ${testResult.sent ? 'text-emerald-800' : testResult.previewOnly ? 'text-amber-900' : 'text-red-800'}`}>
                  {testResult.sent ? 'Email Actually Sent!' : testResult.previewOnly ? 'PREVIEW ONLY — NO EMAIL WAS SENT (SMTP Not Configured)' : 'Email Could Not Be Sent'}
                </p>
                <p className={`mt-1 text-xs leading-relaxed ${testResult.previewOnly ? 'text-amber-900/90' : testResult.sent ? 'text-emerald-900' : 'text-red-800'}`}>{testResult.message}</p>
                {testResult.preview && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-white p-4 text-xs shadow-inner">
                    <p><strong>To:</strong> {testResult.preview.to}</p>
                    <p className="mt-1"><strong>Subject:</strong> {testResult.preview.subject}</p>
                    <pre className="mt-3 whitespace-pre-wrap font-sans leading-relaxed text-slate-700">{testResult.preview.body}</pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
