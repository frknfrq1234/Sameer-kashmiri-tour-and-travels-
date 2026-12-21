import { NextResponse } from 'next/server';
import { requireApiPermission } from '@/lib/auth';
import { emailSettingsSchema } from '@/lib/validation';
import { getEmailSettingsSafe, saveEmailSettingsFromInput } from '@/lib/email';
import { logAudit } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'email:manage');
  if (!gate.ok) return gate.response;
  const raw = getEmailSettingsSafe() as Record<string, unknown>;
  return NextResponse.json({
    ok: true,
    emailSettings: {
      businessEmail: String(raw.business_email || ''),
      notificationEmail: String(raw.notification_email || ''),
      fromEmail: String(raw.from_email || ''),
      fromName: String(raw.from_name || ''),
      smtpHost: String(raw.smtp_host || ''),
      smtpPort: Number(raw.smtp_port || 587),
      smtpSecure: Boolean(raw.smtp_secure),
      smtpUser: String(raw.smtp_user || ''),
      hasSmtpPassword: Boolean(raw.has_smtp_password),
      smtpFromEnv: Boolean(raw.smtp_from_env),
      customerSubject: String(raw.customer_subject || ''),
      customerBody: String(raw.customer_body || ''),
      adminSubject: String(raw.admin_subject || ''),
      adminBody: String(raw.admin_body || ''),
      bookingConfirmationMessage: String(raw.booking_confirmation_message || ''),
      autoReplyEnabled: Boolean(raw.auto_reply_enabled),
      notifyAdminEnabled: Boolean(raw.notify_admin_enabled),
      updatedAt: String(raw.updated_at || '')
    }
  });
}

export async function PUT(req: Request) {
  const gate = await requireApiPermission(req, 'email:manage');
  if (!gate.ok) return gate.response;
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = emailSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Please check your email settings fields.' }, { status: 400 });
  }
  saveEmailSettingsFromInput(parsed.data);
  logAudit(gate.admin.id, gate.admin.name, 'EMAIL_SETTINGS_UPDATE', 'email_settings', 1, 'SMTP and templates updated');
  return NextResponse.json({ ok: true, message: 'Email settings saved securely.' });
}
