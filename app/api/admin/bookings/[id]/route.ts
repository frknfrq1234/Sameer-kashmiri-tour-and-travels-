import { NextResponse } from 'next/server';
import { getDb, queryOne, logAudit } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { bookingAdminUpdateSchema } from '@/lib/validation';
import { mapBooking } from '@/lib/booking-utils';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiPermission(req, 'bookings:write');
  if (!gate.ok) return gate.response;
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: 'Invalid booking ID.' }, { status: 400 });

  const existing = queryOne<Record<string, unknown>>('SELECT * FROM bookings WHERE id = ?', id);
  if (!existing) return NextResponse.json({ ok: false, error: 'Booking not found.' }, { status: 404 });

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ ok: false, error: 'Invalid JSON.' }, { status: 400 }); }
  const parsed = bookingAdminUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid update.' }, { status: 400 });
  }

  const newStatus = parsed.data.status ?? String(existing.status);
  const newNotes = parsed.data.internalNotes !== undefined ? parsed.data.internalNotes : String(existing.internal_notes || '');
  getDb().prepare("UPDATE bookings SET status = ?, internal_notes = ?, updated_at = datetime('now') WHERE id = ?").run(newStatus, newNotes, id);

  const detailParts: string[] = [];
  if (parsed.data.status && parsed.data.status !== existing.status) detailParts.push(`status ${existing.status} -> ${parsed.data.status}`);
  if (parsed.data.internalNotes !== undefined && parsed.data.internalNotes !== existing.internal_notes) detailParts.push('notes updated');
  logAudit(gate.admin.id, gate.admin.name, 'BOOKING_UPDATE', 'booking', existing.reference as string, detailParts.join('; ') || 'no changes');

  const updated = queryOne<Record<string, unknown>>('SELECT * FROM bookings WHERE id = ?', id);
  return NextResponse.json({ ok: true, booking: mapBooking(updated || {}) });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiPermission(req, 'bookings:delete');
  if (!gate.ok) return gate.response;
  const { id: rawId } = await ctx.params;
  const id = Number(rawId);
  const existing = queryOne<Record<string, unknown>>('SELECT id, reference FROM bookings WHERE id = ?', id);
  if (!existing) return NextResponse.json({ ok: false, error: 'Booking not found.' }, { status: 404 });
  getDb().prepare('DELETE FROM bookings WHERE id = ?').run(id);
  logAudit(gate.admin.id, gate.admin.name, 'BOOKING_DELETE', 'booking', String(existing.reference), `Deleted booking #${id}`);
  return NextResponse.json({ ok: true });
}
