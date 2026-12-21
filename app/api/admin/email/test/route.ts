import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiPermission } from '@/lib/auth';
import { sendTestEmail } from '@/lib/email';
import { logAudit } from '@/lib/db';
import { getPublicSettings } from '@/lib/queries';

export const dynamic = 'force-dynamic';

const schema = z.object({ recipient: z.string().trim().email('Please enter a valid recipient email address for the test.').max(160) });

export async function POST(req: Request) {
  const gate = await requireApiPermission(req, 'email:manage');
  if (!gate.ok) return gate.response;

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Enter a valid email address.' }, { status: 400 });

  const res = await sendTestEmail(parsed.data.recipient);
  const s = getPublicSettings();
  logAudit(gate.admin.id, gate.admin.name, 'EMAIL_TEST', 'email', '', `configured=${res.configured} sent=${res.success}`);

  return NextResponse.json({
    ok: res.success,
    configured: res.configured,
    sent: res.configured && res.success,
    previewOnly: !res.configured,
    message: res.message,
    preview: {
      to: parsed.data.recipient,
      subject: `[PREVIEW — NOT SENT] SMTP Test · ${s.siteName}`,
      body: `This is an on-screen preview of the test email for ${s.siteName} (${s.tagline}).\n\nBecause SMTP is not configured yet, no email has been sent to ${parsed.data.recipient}.\n\nOnce you save your SMTP host, port, username and app password above and click Save, then click Send Test Email, the real email will be delivered via Nodemailer to your inbox.`
    }
  });
}
