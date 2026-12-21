import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { mapBooking } from '@/lib/booking-utils';
import type { Row } from './helper-types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const gate = await requireApiPermission(req, 'dashboard:view');
  if (!gate.ok) return gate.response;

  const db = getDb();
  const scalar = (sql: string, ...args: (string | number)[]) =>
    (db.prepare(sql).get(...args) as { c: number }).c;

  const counts = {
    totalEnquiries: scalar('SELECT COUNT(*) AS c FROM bookings'),
    tourEnquiries: scalar("SELECT COUNT(*) AS c FROM bookings WHERE enquiry_type != 'contact'"),
    contactMessages: scalar("SELECT COUNT(*) AS c FROM bookings WHERE enquiry_type = 'contact'"),
    newBookings: scalar("SELECT COUNT(*) AS c FROM bookings WHERE status = 'New'"),
    pendingBookings: scalar("SELECT COUNT(*) AS c FROM bookings WHERE status = 'Pending'"),
    confirmedBookings: scalar("SELECT COUNT(*) AS c FROM bookings WHERE status = 'Confirmed'"),
    completedBookings: scalar("SELECT COUNT(*) AS c FROM bookings WHERE status = 'Completed'"),
    cancelledBookings: scalar("SELECT COUNT(*) AS c FROM bookings WHERE status = 'Cancelled'"),
    packages: scalar('SELECT COUNT(*) AS c FROM tour_packages'),
    packagesEnabled: scalar('SELECT COUNT(*) AS c FROM tour_packages WHERE enabled = 1'),
    destinations: scalar('SELECT COUNT(*) AS c FROM destinations'),
    destinationsEnabled: scalar('SELECT COUNT(*) AS c FROM destinations WHERE enabled = 1'),
    hotels: scalar('SELECT COUNT(*) AS c FROM hotels'),
    vehicles: scalar('SELECT COUNT(*) AS c FROM vehicles'),
    testimonials: scalar('SELECT COUNT(*) AS c FROM testimonials'),
    faqs: scalar('SELECT COUNT(*) AS c FROM faqs'),
    personalities: scalar('SELECT COUNT(*) AS c FROM personalities'),
    blogPosts: scalar('SELECT COUNT(*) AS c FROM blog_posts'),
    media: scalar('SELECT COUNT(*) AS c FROM media')
  };

  const statusOrder = ['New', 'Pending', 'Confirmed', 'Completed', 'Cancelled'];
  const statusRows = db.prepare('SELECT status, COUNT(*) AS count FROM bookings GROUP BY status').all() as unknown as { status: string; count: number }[];
  const statusChart = statusOrder.map((s) => ({ status: s, count: Number(statusRows.find((r) => r.status === s)?.count || 0) }));

  // Page view stats from site_events (public customer pages only — admin path excluded at write time too)
  const now = Date.now();
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const todayStartMs = dayStart.getTime();
  const sevenDaysAgo = todayStartMs - 6 * 24 * 60 * 60 * 1000;

  const viewRows = db
    .prepare("SELECT path, created_at FROM site_events WHERE type = 'page_view' AND created_at >= ?")
    .all(sevenDaysAgo) as unknown as { path: string; created_at: number }[];

  const dailyMap: { label: string; dateKey: string; views: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(todayStartMs - (6 - i) * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
    dailyMap.push({ label, dateKey: key, views: 0 });
  }
  for (const r of viewRows) {
    const d = new Date(Number(r.created_at));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const bucket = dailyMap.find((x) => x.dateKey === key);
    if (bucket) bucket.views += 1;
  }

  const viewsToday = scalar("SELECT COUNT(*) AS c FROM site_events WHERE type = 'page_view' AND created_at >= ?", todayStartMs);
  const viewsLast7Days = scalar("SELECT COUNT(*) AS c FROM site_events WHERE type = 'page_view' AND created_at >= ?", sevenDaysAgo);
  const viewsTotal = scalar("SELECT COUNT(*) AS c FROM site_events WHERE type = 'page_view'");
  const topPages = db
    .prepare("SELECT path, COUNT(*) AS views FROM site_events WHERE type = 'page_view' AND path NOT LIKE '/admin%' GROUP BY path ORDER BY views DESC, path ASC LIMIT 8")
    .all() as unknown as { path: string; views: number }[];

  const canReadBookings = hasPermission(gate.admin.role, 'bookings:read');
  const recentEnquiries = canReadBookings
    ? (db.prepare('SELECT * FROM bookings ORDER BY datetime(created_at) DESC, id DESC LIMIT 8').all() as unknown as Row[]).map(mapBooking)
    : null;

  return NextResponse.json({
    ok: true,
    generatedAt: new Date(now).toISOString(),
    counts,
    statusChart,
    pageViews: { today: viewsToday, last7Days: viewsLast7Days, total: viewsTotal, daily: dailyMap.map(({ label, views }) => ({ label, views })), topPages },
    recentEnquiries
  });
}
