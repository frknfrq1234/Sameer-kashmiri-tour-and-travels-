import { NextResponse } from 'next/server';
import { queryAll } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { buildBookingFilter, mapBooking } from '@/lib/booking-utils';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'bookings:read');
  if (!gate.ok) return gate.response;

  const where: string[] = [];
  const params: (string | number)[] = [];
  const whereSql = buildBookingFilter(where, params, new URL(req.url).searchParams);
  const rows = queryAll(`SELECT * FROM bookings${whereSql} ORDER BY datetime(created_at) DESC, id DESC LIMIT 1000`, ...params);
  const countsRow = queryAll<{ total: number }>(`SELECT COUNT(*) AS total FROM bookings${whereSql}`, ...params);
  return NextResponse.json({ ok: true, bookings: rows.map(mapBooking), totalMatching: countsRow[0]?.total || rows.length });
}
