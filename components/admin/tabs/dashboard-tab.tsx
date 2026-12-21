'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Eye, Users, Compass, MapPin, Hotel, Car, Star, MessageSquareQuote, HelpCircle, BookOpen, Feather, Image as ImageIcon, ArrowRight } from 'lucide-react';
import { apiJson, friendlyDateTime } from '../api';
import { Spinner, StatusBadge } from '../ui';
import { hasPermission, type AdminRole } from '@/lib/permissions';

interface DashData {
  counts: {
    totalEnquiries: number; tourEnquiries: number; contactMessages: number;
    newBookings: number; pendingBookings: number; confirmedBookings: number; completedBookings: number; cancelledBookings: number;
    packages: number; packagesEnabled: number; destinations: number; destinationsEnabled: number; hotels: number; vehicles: number;
    testimonials: number; faqs: number; personalities: number; blogPosts: number; media: number;
  };
  statusChart: { status: string; count: number }[];
  pageViews: { today: number; last7Days: number; total: number; daily: { label: string; views: number }[]; topPages: { path: string; views: number }[] };
  recentEnquiries: { id: number; reference: string; enquiryType: string; name: string; preferredDestination: string; packageName: string; status: string; createdAt: string }[] | null;
}

export function DashboardTab({ role, onNavigate }: { role: AdminRole; onNavigate: (tab: string) => void }) {
  const [data, setData] = useState<DashData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiJson<DashData>('/api/admin/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="rounded-2xl bg-red-50 p-6 text-sm font-semibold text-red-700">{error}</div>;
  if (!data) return <Spinner label="Loading dashboard overview…" />;

  const { counts, statusChart, pageViews, recentEnquiries } = data;
  const maxStatus = Math.max(1, ...statusChart.map((s) => s.count));
  const maxDaily = Math.max(1, ...pageViews.daily.map((d) => d.views));
  const canReadBookings = hasPermission(role, 'bookings:read');

  const contentCounts = [
    { label: 'Packages', value: counts.packages, extra: `${counts.packagesEnabled} live`, tab: 'packages', icon: <Compass className="h-4 w-4" /> },
    { label: 'Destinations', value: counts.destinations, extra: `${counts.destinationsEnabled} live`, tab: 'destinations', icon: <MapPin className="h-4 w-4" /> },
    { label: 'Hotels', value: counts.hotels, extra: 'Sample listings', tab: 'hotels', icon: <Hotel className="h-4 w-4" /> },
    { label: 'Vehicles', value: counts.vehicles, extra: 'Transport fleet', tab: 'transport', icon: <Car className="h-4 w-4" /> },
    { label: 'Legends', value: counts.personalities, extra: 'Historical figures', tab: 'personalities', icon: <Feather className="h-4 w-4" /> },
    { label: 'Testimonials', value: counts.testimonials, extra: 'Guest reviews', tab: 'testimonials', icon: <Star className="h-4 w-4" /> },
    { label: 'FAQs', value: counts.faqs, extra: 'Questions', tab: 'faqs', icon: <HelpCircle className="h-4 w-4" /> },
    { label: 'Blog Posts', value: counts.blogPosts, extra: 'Stories & tips', tab: 'blog', icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Media Files', value: counts.media, extra: 'In library', tab: 'media', icon: <ImageIcon className="h-4 w-4" /> }
  ];

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-3xl bg-[#0E3B2E] p-6 text-white shadow-lg sm:p-8 lattice-dark">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E3C26B]">SAMEER KASHMIRI TOUR &amp; TRAVELS</p>
        <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">Welcome to Your Live Command Centre</h1>
        <p className="mt-2 text-sm text-white/75">Every edit you save here updates the public website immediately — no code rebuilds or GitHub push needed.</p>
      </div>

      {canReadBookings && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <button type="button" onClick={() => onNavigate('bookings')} className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Enquiries</p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E]">{counts.totalEnquiries}</p>
            <p className="mt-2 text-xs font-semibold text-blue-600">{counts.newBookings} New to review</p>
          </button>
          <button type="button" onClick={() => onNavigate('bookings')} className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Tour Bookings</p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E]">{counts.tourEnquiries}</p>
            <p className="mt-2 text-xs font-semibold text-emerald-700">{counts.confirmedBookings} Confirmed · {counts.pendingBookings} Pending</p>
          </button>
          <button type="button" onClick={() => onNavigate('bookings')} className="rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:shadow-md">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Contact Messages</p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E]">{counts.contactMessages}</p>
            <p className="mt-2 text-xs font-semibold text-purple-700">General questions &amp; requests</p>
          </button>
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400"><Eye className="h-3.5 w-3.5 text-gold" /> Page Views (All)</p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#0E3B2E]">{pageViews.total}</p>
            <p className="mt-2 text-xs font-semibold text-emerald-700">{pageViews.today} today · {pageViews.last7Days} in last 7 days</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Simple 7-day chart */}
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]"><BarChart3 className="h-5 w-5 text-gold" /> Public Website Visitors</h2>
              <p className="text-xs text-slate-500">Page views recorded over the last 7 days (Admin pages excluded from tracking)</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{pageViews.last7Days} views / 7 days</span>
          </div>

          <div className="mt-7 flex h-44 items-end gap-3">
            {pageViews.daily.map((d) => (
              <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-xs font-bold text-[#0E3B2E]">{d.views}</span>
                <div className="flex h-28 w-full items-end justify-center">
                  <div
                    title={`${d.label}: ${d.views} views`}
                    className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-[#0E3B2E] to-[#2A7B63] transition-all"
                    style={{ height: `${Math.max(6, Math.round((d.views / maxDaily) * 100))}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>

          {pageViews.topPages.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">Most Viewed Pages</p>
              <div className="flex flex-wrap gap-2">
                {pageViews.topPages.map((tp) => (
                  <span key={tp.path} className="rounded-lg bg-slate-50 px-2.5 py-1 text-xs text-slate-600 ring-1 ring-slate-200/70">
                    <strong className="text-slate-800">{tp.path}</strong> · {tp.views}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bookings pipeline or quick guide */}
        <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200/80 lg:col-span-5">
          {canReadBookings ? (
            <>
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Enquiry Pipeline</h2>
              <p className="text-xs text-slate-500">Bookings by current status</p>
              <div className="mt-6 space-y-4">
                {statusChart.map((s) => (
                  <div key={s.status}>
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-700">
                      <span>{s.status}</span>
                      <span className="font-bold text-[#0E3B2E]">{s.count}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${s.status === 'New' ? 'bg-blue-500' : s.status === 'Pending' ? 'bg-amber-500' : s.status === 'Confirmed' ? 'bg-emerald-600' : s.status === 'Completed' ? 'bg-slate-600' : 'bg-red-500'}`} style={{ width: `${Math.max(s.count ? 8 : 0, (s.count / maxStatus) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Your Content Editor Role</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                You can manage page copy, hero banners, about sections, Legends of Kashmir profiles, guest testimonials, FAQs, blog stories and media library images.
              </p>
              <p className="mt-3 rounded-2xl bg-amber-50 p-3.5 text-xs text-amber-900 ring-1 ring-amber-200">
                As a Content Editor, bookings, customer details, WhatsApp settings, branding colours, email settings and admin user accounts are not visible to your role.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Content Counts */}
      <div>
        <h2 className="mb-4 font-serif text-2xl font-bold text-[#0E3B2E]">Website Content Overview</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
          {contentCounts.map((c) => (
            <button key={c.label} type="button" onClick={() => onNavigate(c.tab)} className="rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-emerald-300">
              <div className="flex items-center justify-between text-slate-400">
                {c.icon}
                <ArrowRight className="h-3 w-3" />
              </div>
              <p className="mt-2 font-serif text-3xl font-bold text-[#0E3B2E]">{c.value}</p>
              <p className="mt-0.5 text-xs font-bold text-slate-800">{c.label}</p>
              <p className="text-[10px] text-slate-400">{c.extra}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Enquiries */}
      {canReadBookings && recentEnquiries && (
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200/80">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-6 py-5">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]"><Users className="h-5 w-5 text-gold" /> Recent Enquiries &amp; Messages</h2>
            <button type="button" onClick={() => onNavigate('bookings')} className="inline-flex items-center gap-1 text-xs font-bold text-[#0E3B2E] hover:underline">Manage all bookings <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              <MessageSquareQuote className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              No enquiries yet. Share your website link and submit a test booking on <code className="font-mono">/booking</code> to see it appear here instantly.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                  <tr><th className="px-5 py-3">Reference</th><th className="px-5 py-3">Guest</th><th className="px-5 py-3">Type &amp; Details</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Received</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentEnquiries.map((b) => (
                    <tr key={b.id} onClick={() => onNavigate('bookings')} className="cursor-pointer hover:bg-slate-50">
                      <td className="px-5 py-3 font-mono font-bold text-[#0E3B2E]">{b.reference}</td>
                      <td className="px-5 py-3 font-semibold text-slate-800">{b.name}</td>
                      <td className="px-5 py-3 text-slate-600">{b.enquiryType === 'contact' ? 'Contact Message' : (b.packageName || b.preferredDestination || 'Tour Enquiry')}</td>
                      <td className="px-5 py-3"><StatusBadge status={b.status} /></td>
                      <td className="px-5 py-3 text-slate-500">{friendlyDateTime(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
