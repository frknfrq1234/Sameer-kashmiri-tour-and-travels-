import { queryAll, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { buildBookingFilter, mapBooking, type AdminBooking } from '@/lib/booking-utils';

export const dynamic = 'force-dynamic';

function csvCell(val: string | number | null | undefined): string {
  let s = val === null || val === undefined ? '' : String(val);
  // Protect against spreadsheet formula injection
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'bookings:export');
  if (!gate.ok) return gate.response;

  const url = new URL(req.url);
  const format = url.searchParams.get('format') === 'json' ? 'json' : 'csv';
  const where: string[] = [];
  const params: (string | number)[] = [];
  const whereSql = buildBookingFilter(where, params, url.searchParams);
  const bookings: AdminBooking[] = (queryAll(`SELECT * FROM bookings${whereSql} ORDER BY datetime(created_at) DESC, id DESC`, ...params)).map(mapBooking);

  const dateStamp = new Date().toISOString().slice(0, 10);
  logAudit(gate.admin.id, gate.admin.name, 'BOOKINGS_EXPORT', 'bookings', '', `Exported ${bookings.length} records as ${format.toUpperCase()}`);

  if (format === 'json') {
    return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), count: bookings.length, bookings }, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="kashmir-enquiries-${dateStamp}.json"`
      }
    });
  }

  const headers = [
    'Reference', 'Date Submitted', 'Enquiry Type', 'Status', 'Name', 'Phone', 'Email',
    'Arrival Date', 'Departure Date', 'Adults', 'Children', 'Destination', 'Package',
    'Hotel Category', 'Selected Hotel', 'Selected Vehicle', 'Special Requirements', 'Message', 'Email Status', 'Internal Notes'
  ];
  const lines = bookings.map((b) =>
    [
      b.reference, b.createdAt, b.enquiryType, b.status, b.name, b.phone, b.email,
      b.arrivalDate, b.departureDate, b.adults, b.children, b.preferredDestination, b.packageName,
      b.hotelCategory, b.selectedHotel, b.selectedVehicle, b.specialRequirements, b.message, b.emailStatus, b.internalNotes
    ].map(csvCell).join(',')
  );
  // UTF-8 BOM ensures Excel opens Unicode characters (such as ₹ and ★) cleanly
  const csv = '\uFEFF' + headers.map(csvCell).join(',') + '\n' + lines.join('\n');
  return new Response(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="kashmir-enquiries-${dateStamp}.csv"`
    }
  });
}
