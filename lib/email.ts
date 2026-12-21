import nodemailer from 'nodemailer';
import { getDb, queryOne } from './db';
import { decryptSecret, encryptSecret } from './crypto';

export function getEmailSettingsRaw() {
  getDb();
  return queryOne<Record<string, string | number>>( 'SELECT * FROM email_settings WHERE id = 1') || ({} as Record<string, string | number>);
}

export function getEmailSettingsSafe() {
  const raw = getEmailSettingsRaw();
  const hasDbPassword = Boolean(raw.smtp_password_enc);
  const hasEnvPassword = Boolean(process.env.SMTP_PASS);
  const { smtp_password_enc, ...safe } = raw;
  void smtp_password_enc;
  return {
    ...safe,
    has_smtp_password: hasDbPassword || hasEnvPassword,
    smtp_from_env: Boolean(process.env.SMTP_HOST),
    smtp_password_source: process.env.SMTP_PASS ? 'environment' : hasDbPassword ? 'database' : 'none'
  };
}

export interface SmtpResult {
  configured: boolean;
  success: boolean;
  message: string;
}

function getEffectiveSmtpConfig() {
  const s = getEmailSettingsRaw();
  const dbHost = String(s.smtp_host || '').trim();
  const envHost = (process.env.SMTP_HOST || '').trim();
  const host = envHost || dbHost;
  if (!host) return null;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : Number(s.smtp_port || 587);
  const secure = process.env.SMTP_SECURE !== undefined && process.env.SMTP_SECURE !== ''
    ? process.env.SMTP_SECURE.toLowerCase() === 'true'
    : Boolean(s.smtp_secure);
  const user = process.env.SMTP_USER ? process.env.SMTP_USER : String(s.smtp_user || '').trim();
  const pass = process.env.SMTP_PASS ? process.env.SMTP_PASS : decryptSecret(String(s.smtp_password_enc || ''));
  const fromEmail = (process.env.SMTP_FROM || '').trim() || String(s.from_email || s.business_email || '').trim() || user;
  const fromName = String(s.from_name || 'SAMEER KASHMIRI TOUR & TRAVELS').trim();
  return { host, port, secure, user, pass, fromEmail, fromName, dbHost, envHost };
}

function getTransporter(cfg: NonNullable<ReturnType<typeof getEffectiveSmtpConfig>>) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.user ? { user: cfg.user, pass: cfg.pass } : undefined,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000
  });
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  let out = tpl || '';
  for (const [k, v] of Object.entries(vars)) {
    out = out.split(`{${k}}`).join(v);
  }
  return out;
}

export async function sendTestEmail(recipient: string): Promise<SmtpResult> {
  const cfg = getEffectiveSmtpConfig();
  if (!cfg) {
    return {
      configured: false,
      success: false,
      message: 'SMTP is not configured yet. Save SMTP server details (or set SMTP_HOST in server .env) and then click Send Test Email.'
    };
  }
  try {
    const transporter = getTransporter(cfg);
    await transporter.verify();
    const brand = 'SAMEER KASHMIRI TOUR & TRAVELS';
    await transporter.sendMail({
      from: `"${cfg.fromName.replace(/"/g, '')}" <${cfg.fromEmail}>`,
      to: recipient,
      subject: `SMTP Test Successful – ${brand}`,
      text: `Congratulations! Your email configuration for ${brand} is working.\n\nTest sent at: ${new Date().toISOString()}\nSMTP Host: ${cfg.host}:${cfg.port}`,
      html: `<div style="font-family:Arial,sans-serif;padding:24px;border:1px solid #d8e5de;border-radius:12px"><h2 style="color:#0E3B2E">Email Configuration Working!</h2><p>Your SMTP connection for <strong>${brand}</strong> has been verified and a test email was successfully sent.</p><p style="color:#666;font-size:13px">SMTP host: ${escapeHtml(cfg.host)}:${cfg.port}</p></div>`
    });
    return { configured: true, success: true, message: `Test email sent successfully to ${recipient}. Please check the inbox (and spam folder).` };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown SMTP error';
    const cleaned = cfg.pass ? msg.split(cfg.pass).join('[redacted]') : msg;
    return { configured: true, success: false, message: `Could not send test email: ${cleaned.slice(0, 360)}` };
  }
}

export async function sendBookingEmails(booking: {
  reference: string;
  enquiry_type: string;
  name: string;
  phone: string;
  email: string;
  arrival_date?: string | null;
  departure_date?: string | null;
  adults: number;
  children: number;
  preferred_destination?: string | null;
  package_name?: string | null;
  hotel_category?: string | null;
  selected_hotel?: string | null;
  selected_vehicle?: string | null;
  special_requirements?: string | null;
  message?: string | null;
}): Promise<'sent' | 'not_configured' | 'failed'> {
  const cfg = getEffectiveSmtpConfig();
  if (!cfg) return 'not_configured';

  const s = getEmailSettingsRaw();
  const settings = getDb().prepare('SELECT value FROM website_settings WHERE key = ?');
  const brandRow = settings.get('site_name') as { value?: string } | undefined;
  const brand = brandRow?.value || 'SAMEER KASHMIRI TOUR & TRAVELS';
  const extra = [booking.selected_hotel, booking.selected_vehicle].filter(Boolean).join(' · ');
  const travellers = `${booking.adults} Adult${booking.adults === 1 ? '' : 's'}${booking.children ? `, ${booking.children} Child${booking.children > 1 ? 'ren' : ''}` : ''}`;
  const vars = {
    name: booking.name,
    reference: booking.reference,
    package: booking.package_name || 'Custom / Flexible Kashmir Tour',
    arrival: booking.arrival_date || 'Flexible',
    departure: booking.departure_date || 'Flexible',
    travellers,
    brand,
    confirmation_message: String(s.booking_confirmation_message || ''),
    phone: booking.phone,
    email: booking.email,
    destination: booking.preferred_destination || extra || 'Kashmir',
    type: booking.enquiry_type,
    hotel_category: booking.hotel_category || 'To be advised',
    message: booking.message || booking.special_requirements || 'None'
  };

  const fromAddr = cfg.fromEmail;
  const notifyTo = String(s.notification_email || s.business_email || '').trim();
  const tasks: Promise<unknown>[] = [];
  const transporter = getTransporter(cfg);

  try {
    if (s.notify_admin_enabled && notifyTo) {
      const subject = fillTemplate(String(s.admin_subject || 'New enquiry {reference}'), vars);
      const textBody = fillTemplate(String(s.admin_body || ''), vars);
      tasks.push(
        transporter.sendMail({
          from: `"${cfg.fromName.replace(/"/g, '')}" <${fromAddr}>`,
          to: notifyTo,
          replyTo: booking.email,
          subject,
          text: textBody,
          html: `<div style="font-family:Arial,sans-serif;line-height:1.65;color:#1f2937"><h2 style="color:#0E3B2E">${escapeHtml(subject)}</h2><div style="white-space:normal;background:#f6f9f7;border:1px solid #dcebe3;padding:18px;border-radius:10px">${escapeHtml(textBody).replace(/\n/g, '<br>')}</div></div>`
        })
      );
    }
    if (s.auto_reply_enabled && booking.email) {
      const subject = fillTemplate(String(s.customer_subject || 'Thank you for your Kashmir enquiry – {reference}'), vars);
      const textBody = fillTemplate(String(s.customer_body || ''), vars);
      tasks.push(
        transporter.sendMail({
          from: `"${cfg.fromName.replace(/"/g, '')}" <${fromAddr}>`,
          to: booking.email,
          subject,
          text: textBody,
          html: `<div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:26px;border:1px solid #e5e7eb;border-radius:16px"><h2 style="color:#0E3B2E;font-weight:normal">${escapeHtml(brand)}</h2><div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7;color:#333">${escapeHtml(textBody).replace(/\n/g, '<br>')}</div><hr style="border:none;border-top:1px solid #eee;margin:24px 0"><p style="font-family:Arial,sans-serif;font-size:12px;color:#888">${escapeHtml(brand)} · Discover Kashmir – Paradise on Earth.</p></div>`
        })
      );
    }
    if (!tasks.length) return 'sent';
    await Promise.race([
      Promise.all(tasks),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Email delivery timed out')), 10000))
    ]);
    return 'sent';
  } catch (e) {
    console.error('Booking email notification failed (booking saved safely):', e instanceof Error ? e.message : e);
    return 'failed';
  }
}

export function saveEmailSettingsFromInput(v: {
  businessEmail: string; notificationEmail: string; fromEmail: string; fromName: string;
  smtpHost: string; smtpPort: number; smtpSecure: boolean; smtpUser: string;
  newSmtpPassword?: string; clearSmtpPassword?: boolean;
  customerSubject: string; customerBody: string; adminSubject: string; adminBody: string;
  bookingConfirmationMessage: string; autoReplyEnabled: boolean; notifyAdminEnabled: boolean;
}) {
  const db = getDb();
  const encPassword = v.newSmtpPassword ? encryptSecret(v.newSmtpPassword) : v.clearSmtpPassword ? '' : null;
  db.exec('BEGIN');
  try {
    db.prepare(`
      UPDATE email_settings SET
        business_email = ?, notification_email = ?, from_email = ?, from_name = ?,
        smtp_host = ?, smtp_port = ?, smtp_secure = ?, smtp_user = ?,
        customer_subject = ?, customer_body = ?, admin_subject = ?, admin_body = ?,
        booking_confirmation_message = ?, auto_reply_enabled = ?, notify_admin_enabled = ?,
        updated_at = datetime('now')
      WHERE id = 1
    `).run(
      v.businessEmail, v.notificationEmail, v.fromEmail, v.fromName,
      v.smtpHost, v.smtpPort, v.smtpSecure ? 1 : 0, v.smtpUser,
      v.customerSubject, v.customerBody, v.adminSubject, v.adminBody,
      v.bookingConfirmationMessage, v.autoReplyEnabled ? 1 : 0, v.notifyAdminEnabled ? 1 : 0
    );
    if (encPassword !== null) {
      db.prepare('UPDATE email_settings SET smtp_password_enc = ? WHERE id = 1').run(encPassword);
    }
    if (v.businessEmail) {
      db.prepare(`INSERT INTO website_settings (key, value, updated_at) VALUES ('contact_email', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`).run(v.businessEmail);
    }
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  // Invalidate public settings cache so contact email sync reflects immediately
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('./db').invalidateSettingsCache();
  } catch {}
}
