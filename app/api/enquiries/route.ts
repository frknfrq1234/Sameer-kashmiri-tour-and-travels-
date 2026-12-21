import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { generateBookingReference } from '@/lib/crypto';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { publicEnquirySchema } from '@/lib/validation';
import { getPublicSettings } from '@/lib/queries';
import { buildWhatsAppUrl } from '@/lib/site-utils';
import { sendBookingEmails } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`enquiry:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: `Too many enquiries from your network right now. Please try again in ${Math.ceil(rl.retryAfterSeconds / 60)} minute(s).` },
      { status: 429 }
    );
  }

  const contentLength = Number(req.headers.get('content-length') || 0);
  if (contentLength > 60000) {
    return NextResponse.json({ ok: false, error: 'Your message is too long. Please shorten it to under 2,500 characters.' }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid form submission. Please refresh and try again.' }, { status: 400 });
  }

  // Honeypot check — bots fill invisible company_website field. Silently discard without storing.
  if (typeof body.company_website === 'string' && body.company_website.trim().length > 0) {
    console.warn('[Anti-spam] Honeypot triggered from IP', ip);
    return NextResponse.json({
      ok: true,
      reference: `SKT-${new Date().getFullYear()}-FILTERED`,
      emailStatus: 'not_configured',
      whatsappUrl: '',
      summary: { name: String(body.name || ''), enquiry_type: 'tour' }
    });
  }

  // Minimum human fill time check (2.2 seconds)
  const startedAt = typeof body.form_started_at === 'number' ? body.form_started_at : 0;
  if (startedAt > 0 && Math.abs(Date.now() - startedAt) < 2200 && Date.now() >= startedAt) {
    return NextResponse.json(
      { ok: false, error: 'Please take a brief moment to review your details, then click Submit again.' },
      { status: 400 }
    );
  }

  const parsed = publicEnquirySchema.safeParse(body);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => ({ field: i.path.join('.') || 'form', message: i.message }));
    return NextResponse.json({ ok: false, error: issues[0]?.message || 'Please check your details.', issues }, { status: 400 });
  }

  const data = parsed.data;
  const db = getDb();

  // Validate package if package_id supplied — never allow disabled/non-existent package IDs
  let linkedPackage: { id: number; name: string } | null = null;
  if (data.package_id) {
    const prow = db.prepare('SELECT id, name FROM tour_packages WHERE id = ? AND enabled = 1').get(data.package_id) as { id: number; name: string } | undefined;
    if (!prow) {
      return NextResponse.json({ ok: false, error: 'The package you selected is no longer available. Please choose another package from our list.' }, { status: 400 });
    }
    linkedPackage = prow;
  }

  let customerId: number | null = null;
  let bookingId: number | null = null;
  let reference = generateBookingReference();

  db.exec('BEGIN');
  try {
    const custRow = db
      .prepare('SELECT id FROM customers WHERE phone = ? OR (email != ? AND lower(email) = lower(?)) ORDER BY id ASC LIMIT 1')
      .get(data.phone, '', data.email) as { id: number } | undefined;

    if (custRow) {
      customerId = custRow.id;
      db.prepare("UPDATE customers SET name = ?, phone = ?, email = ?, updated_at = datetime('now') WHERE id = ?").run(data.name, data.phone, data.email, customerId);
    } else {
      const r = db.prepare('INSERT INTO customers (name, phone, email) VALUES (?, ?, ?)').run(data.name, data.phone, data.email);
      customerId = Number(r.lastInsertRowid);
    }

    // Ensure reference uniqueness
    for (let attempt = 0; attempt < 4; attempt++) {
      const exists = db.prepare('SELECT id FROM bookings WHERE reference = ?').get(reference);
      if (!exists) break;
      reference = generateBookingReference();
    }

    const res = db
      .prepare(`
        INSERT INTO bookings (
          reference, customer_id, enquiry_type, name, phone, email, arrival_date, departure_date,
          adults, children, preferred_destination, package_id, package_name, hotel_category,
          selected_hotel, selected_vehicle, special_requirements, message, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
      `)
      .run(
        reference,
        customerId,
        data.enquiry_type,
        data.name,
        data.phone,
        data.email,
        data.arrival_date || null,
        data.departure_date || null,
        data.adults,
        data.children,
        data.preferred_destination,
        linkedPackage ? linkedPackage.id : null,
        linkedPackage ? linkedPackage.name : data.package_name,
        data.hotel_category,
        data.selected_hotel,
        data.selected_vehicle,
        data.special_requirements,
        data.message
      );
    bookingId = Number(res.lastInsertRowid);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('Booking save error:', err);
    return NextResponse.json({ ok: false, error: 'We could not save your enquiry right now. Please try again or contact us directly.' }, { status: 500 });
  }

  // Email notifications (real if configured, otherwise honest not_configured state; booking is already safely saved)
  const bookingRecord = {
    reference,
    enquiry_type: data.enquiry_type,
    name: data.name,
    phone: data.phone,
    email: data.email,
    arrival_date: data.arrival_date || null,
    departure_date: data.departure_date || null,
    adults: data.adults,
    children: data.children,
    preferred_destination: data.preferred_destination,
    package_name: linkedPackage ? linkedPackage.name : data.package_name,
    hotel_category: data.hotel_category,
    selected_hotel: data.selected_hotel,
    selected_vehicle: data.selected_vehicle,
    special_requirements: data.special_requirements,
    message: data.message
  };

  const emailStatus = await sendBookingEmails(bookingRecord);
  db.prepare('UPDATE bookings SET email_status = ? WHERE id = ?').run(emailStatus, bookingId);

  const settings = getPublicSettings();
  const waSummary =
    data.enquiry_type === 'contact'
      ? `Assalam-o-Alaikum ${settings.siteName}! I just submitted a contact enquiry (Reference: ${reference}). Name: ${data.name}. Message: ${(data.message || data.special_requirements || '').slice(0, 260)}`
      : `Assalam-o-Alaikum ${settings.siteName}! I have submitted a ${data.enquiry_type} booking enquiry.\nReference: ${reference}\nName: ${data.name}\nDates: ${data.arrival_date || 'Flexible'} to ${data.departure_date || 'Flexible'}\nTravellers: ${data.adults} Adult(s), ${data.children} Child(ren)\nDestination: ${data.preferred_destination || (linkedPackage?.name || data.package_name || 'Kashmir')}\nPlease share the best quotation.`;

  return NextResponse.json({
    ok: true,
    reference,
    emailStatus,
    whatsappUrl: buildWhatsAppUrl(
      {
        whatsapp_enabled: settings.whatsappEnabled,
        whatsapp_country_code: settings.whatsappCountryCode,
        whatsapp_number: settings.whatsappNumber,
        whatsapp_default_message: settings.whatsappDefaultMessage
      },
      waSummary
    ),
    summary: {
      name: data.name,
      arrival_date: data.arrival_date,
      departure_date: data.departure_date,
      adults: data.adults,
      children: data.children,
      preferred_destination: data.preferred_destination,
      package_name: linkedPackage ? linkedPackage.name : data.package_name,
      hotel_category: data.hotel_category,
      selected_hotel: data.selected_hotel,
      selected_vehicle: data.selected_vehicle,
      enquiry_type: data.enquiry_type
    }
  });
}
