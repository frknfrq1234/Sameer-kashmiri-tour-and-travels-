'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Search, Download, Phone, Mail, MessageCircle, Eye, Trash2, RotateCcw, Filter, Loader2, Calendar, Users } from 'lucide-react';
import { BOOKING_STATUSES } from '@/lib/permissions';
import { hasPermission, type AdminRole } from '@/lib/permissions';
import { apiJson, downloadBlob, friendlyDateTime } from '../api';
import { ConfirmModal, Field, Modal, Spinner, StatusBadge, useToast } from '../ui';
import { WhatsappIcon } from '@/components/social-icons';

interface BookingRow {
  id: number;
  reference: string;
  customerId: number | null;
  enquiryType: string;
  name: string;
  phone: string;
  email: string;
  arrivalDate: string;
  departureDate: string;
  adults: number;
  children: number;
  preferredDestination: string;
  packageId: number | null;
  packageName: string;
  hotelCategory: string;
  selectedHotel: string;
  selectedVehicle: string;
  specialRequirements: string;
  message: string;
  status: string;
  internalNotes: string;
  emailStatus: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

function phoneDigits(phone: string): string {
  const d = phone.replace(/\D/g, '');
  if (d.length === 10) return '91' + d;
  return d;
}

export function BookingsTab({ role }: { role: AdminRole }) {
  const { notify } = useToast();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selected, setSelected] = useState<BookingRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BookingRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const canWrite = hasPermission(role, 'bookings:write');
  const canDelete = hasPermission(role, 'bookings:delete');
  const canExport = hasPermission(role, 'bookings:export');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 320);
    return () => clearTimeout(t);
  }, [q]);

  const buildQuery = useCallback(() => {
    const sp = new URLSearchParams();
    if (debouncedQ.trim()) sp.set('q', debouncedQ.trim());
    if (status) sp.set('status', status);
    if (type) sp.set('type', type);
    if (from) sp.set('from', from);
    if (to) sp.set('to', to);
    const s = sp.toString();
    return s ? `?${s}` : '';
  }, [debouncedQ, status, type, from, to]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ bookings: BookingRow[] }>('/api/admin/bookings' + buildQuery());
      setBookings(d.bookings || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [buildQuery, notify]);

  useEffect(() => { void load(); }, [load]);

  async function doExport(format: 'csv' | 'json') {
    setExporting(true);
    try {
      const sp = new URLSearchParams();
      if (debouncedQ.trim()) sp.set('q', debouncedQ.trim());
      if (status) sp.set('status', status);
      if (type) sp.set('type', type);
      if (from) sp.set('from', from);
      if (to) sp.set('to', to);
      sp.set('format', format);
      const res = await fetch(`/api/admin/bookings/export?${sp.toString()}`, { credentials: 'same-origin' });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({ error: 'Export denied' }));
        throw new Error(errJson.error || 'Could not export bookings.');
      }
      const blob = await res.blob();
      downloadBlob(blob, `kashmir-enquiries-${new Date().toISOString().slice(0, 10)}.${format}`);
      notify(`Downloaded ${format.toUpperCase()} export.`, 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Export failed.', 'error');
    } finally {
      setExporting(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiJson(`/api/admin/bookings/${deleteTarget.id}`, 'DELETE');
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
      notify('Booking deleted.', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  function resetFilters() {
    setQ(''); setStatus(''); setType(''); setFrom(''); setTo('');
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Bookings &amp; Enquiries</h1>
          <p className="mt-1 text-sm text-slate-600">Tour booking requests and general messages submitted from the customer website.</p>
        </div>
        {canExport && (
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={exporting} onClick={() => void doExport('csv')} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
              <Download className="h-3.5 w-3.5 text-[#C99A3B]" /> Export CSV (Excel)
            </button>
            <button type="button" disabled={exporting} onClick={() => void doExport('json')} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-60">
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ref no., name, phone, email, package…" aria-label="Search enquiries" className="field-input py-2 pl-9 text-xs" />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status" className="field-input py-2 text-xs lg:col-span-2">
            <option value="">All Statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by enquiry type" className="field-input py-2 text-xs lg:col-span-2">
            <option value="">All Types</option>
            <option value="tour">Tour Bookings</option>
            <option value="transport">Transport Enquiries</option>
            <option value="hotel">Hotel Enquiries</option>
            <option value="contact">Contact Messages</option>
          </select>
          <div className="flex items-center gap-1.5 lg:col-span-4">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="Received from date" className="field-input py-2 text-xs" />
            <span className="text-xs text-slate-400">–</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Received to date" className="field-input py-2 text-xs" />
            <button type="button" onClick={resetFilters} title="Reset all filters" className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"><RotateCcw className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {loading ? <Spinner label="Loading enquiries…" /> : bookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Filter className="mx-auto mb-3 h-9 w-9 text-slate-300" />
          <p className="font-serif text-2xl font-bold text-[#0E3B2E]">No enquiries found for these filters.</p>
          <p className="mt-1 text-xs text-slate-500">New bookings submitted on /booking or messages from /contact appear here automatically.</p>
          <button type="button" onClick={resetFilters} className="mt-4 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700">Show All</button>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {bookings.map((b) => (
              <div key={b.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#0E3B2E]">{b.reference}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="mt-2 font-bold text-slate-900">{b.name}</p>
                <p className="text-xs text-slate-500">{b.phone} · {b.packageName || b.preferredDestination || 'General Enquiry'}</p>
                <button type="button" onClick={() => setSelected(b)} className="mt-3 w-full rounded-xl bg-emerald-50 py-2 text-xs font-bold text-[#0E3B2E]">View Details</button>
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Ref / Date</th>
                    <th className="px-4 py-3">Guest</th>
                    <th className="px-4 py-3">Type &amp; Trip Details</th>
                    <th className="px-4 py-3">Travel Dates</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-emerald-50/30">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono font-bold text-[#0E3B2E]">{b.reference}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{friendlyDateTime(b.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-bold text-slate-900">{b.name}</p>
                        <p className="mt-0.5 text-slate-600">{b.phone}</p>
                        <p className="mt-0.5 text-[11px] text-slate-400">{b.email}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold ${b.enquiryType === 'contact' ? 'bg-purple-100 text-purple-800' : b.enquiryType === 'hotel' ? 'bg-indigo-100 text-indigo-800' : b.enquiryType === 'transport' ? 'bg-cyan-100 text-cyan-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {b.enquiryType.toUpperCase()}
                        </span>
                        <p className="mt-1.5 max-w-xs truncate font-medium text-slate-700">{b.packageName || b.selectedHotel || b.selectedVehicle || b.preferredDestination || b.message.slice(0, 60) || '—'}</p>
                        {b.internalNotes && <p className="mt-1 max-w-xs truncate text-[10px] italic text-amber-700" title={b.internalNotes}>📝 {b.internalNotes}</p>}
                      </td>
                      <td className="px-4 py-3.5 align-top text-slate-600">
                        {b.arrivalDate ? <span>{b.arrivalDate}</span> : <span className="text-slate-300">—</span>}
                        {b.departureDate && <p className="text-[10px] text-slate-400">to {b.departureDate}</p>}
                        <p className="mt-1 text-[10px] text-slate-500">{b.adults}A{b.children ? ` + ${b.children}C` : ''}</p>
                      </td>
                      <td className="px-4 py-3.5 align-top"><StatusBadge status={b.status} /></td>
                      <td className="px-4 py-3.5 text-right align-top">
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" onClick={() => setSelected(b)} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 font-bold text-[#0E3B2E] hover:bg-emerald-100">
                            <Eye className="h-3 w-3" /> Open
                          </button>
                          {canDelete && (
                            <button type="button" onClick={() => setDeleteTarget(b)} aria-label={`Delete booking ${b.reference}`} className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="mt-3 text-right text-xs text-slate-500">Showing {bookings.length} record{bookings.length === 1 ? '' : 's'}</p>
        </>
      )}

      <BookingDetailModal booking={selected} canWrite={canWrite} onClose={() => setSelected(null)} onSaved={(updated) => {
        setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setSelected(updated);
      }} />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void confirmDelete()}
        busy={deleting}
        title="Delete this enquiry?"
        message={`Permanently delete enquiry ${deleteTarget?.reference || ''} from ${deleteTarget?.name || ''}? This cannot be undone.`}
      />
    </div>
  );
}

function BookingDetailModal({
  booking,
  canWrite,
  onClose,
  onSaved
}: {
  booking: BookingRow | null;
  canWrite: boolean;
  onClose: () => void;
  onSaved: (b: BookingRow) => void;
}) {
  const { notify } = useToast();
  const [status, setStatus] = useState('New');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (booking) { setStatus(booking.status); setNotes(booking.internalNotes); }
  }, [booking]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setSaving(true);
    try {
      const d = await apiJson<{ booking: BookingRow }>(`/api/admin/bookings/${booking.id}`, 'PATCH', { status, internalNotes: notes });
      onSaved(d.booking);
      notify('Status and private notes saved.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save changes.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (!booking) return null;
  const waPhone = phoneDigits(booking.phone);
  const waText = encodeURIComponent(`Assalam-o-Alaikum ${booking.name}! Greetings from Sameer Kashmiri Tour & Travels. We are writing regarding your enquiry reference ${booking.reference}.`);
  const subject = encodeURIComponent(`Your Kashmir Enquiry ${booking.reference} — Sameer Kashmiri Tour & Travels`);

  return (
    <Modal open={Boolean(booking)} onClose={onClose} title={`Booking Reference · ${booking.reference}`} subtitle={`Submitted ${friendlyDateTime(booking.createdAt)} · ${booking.enquiryType.toUpperCase()} Enquiry`} wide>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Contact quick buttons */}
          <div className="flex flex-wrap gap-2">
            <a href={`tel:${booking.phone.replace(/[^+\d]/g, '')}`} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"><Phone className="h-3.5 w-3.5" /> Call Guest</a>
            {waPhone && (
              <a href={`https://wa.me/${waPhone}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-bold text-white hover:brightness-105">
                <WhatsappIcon size={15} /> Message Guest on WhatsApp
              </a>
            )}
            {booking.email && (
              <a href={`mailto:${booking.email}?subject=${subject}`} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100"><Mail className="h-3.5 w-3.5" /> Email Guest</a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-white p-4 text-xs ring-1 ring-slate-200">
            <div><p className="text-slate-400">Guest Name</p><p className="mt-0.5 font-bold text-slate-900">{booking.name}</p></div>
            <div><p className="text-slate-400">Phone</p><p className="mt-0.5 font-semibold text-slate-800">{booking.phone}</p></div>
            <div className="col-span-2"><p className="text-slate-400">Email</p><p className="mt-0.5 font-semibold text-slate-800">{booking.email}</p></div>
          </div>

          {booking.enquiryType !== 'contact' && (
            <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Trip Preferences</h4>
              <div className="grid grid-cols-2 gap-y-3 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-1.5 font-semibold text-slate-800"><Calendar className="h-3.5 w-3.5 text-gold" /> {booking.arrivalDate || 'Flexible'} → {booking.departureDate || '—'}</div>
                <div className="flex items-center gap-1.5 font-semibold text-slate-800"><Users className="h-3.5 w-3.5 text-gold" /> {booking.adults} Adults, {booking.children} Children</div>
                {booking.hotelCategory && <div className="text-slate-700">Hotel: <strong>{booking.hotelCategory}</strong></div>}
                {booking.packageName && <div className="col-span-2 font-semibold text-[#0E3B2E]">Package: {booking.packageName}</div>}
                {booking.preferredDestination && <div className="col-span-2 text-slate-700">Destination(s): {booking.preferredDestination}</div>}
                {booking.selectedHotel && <div className="col-span-2 text-slate-700">Hotel Choice: {booking.selectedHotel}</div>}
                {booking.selectedVehicle && <div className="col-span-2 text-slate-700">Vehicle: {booking.selectedVehicle}</div>}
              </div>
            </div>
          )}

          {booking.specialRequirements && (
            <div className="rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-200">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-900">Special Requirements</p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-amber-950">{booking.specialRequirements}</p>
            </div>
          )}

          {booking.message && (
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500"><MessageCircle className="h-3.5 w-3.5" /> Guest Message</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{booking.message}</p>
            </div>
          )}

          <p className="text-[11px] text-slate-400">Email notification status: <strong className="text-slate-600">{booking.emailStatus}</strong> · Source: {booking.source}</p>
        </div>

        {/* Admin controls */}
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <h3 className="font-serif text-xl font-bold text-[#0E3B2E]">Manage Enquiry Status</h3>
          <Field label="Current Status">
            <select value={status} disabled={!canWrite} onChange={(e) => setStatus(e.target.value)} className="field-input font-bold">
              {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>

          <Field label="Internal Notes (Private — never shown on public website)" hint={canWrite ? 'Only signed-in admins with booking permission can read these notes.' : 'You do not have permission to edit notes.'}>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} disabled={!canWrite} rows={7} placeholder="Record phone call notes, quoted package price, follow-up reminders…" className="field-input text-sm" />
          </Field>

          {canWrite && (
            <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] py-3 text-sm font-bold text-white hover:bg-[#0b2c22] disabled:opacity-60">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Status &amp; Notes
            </button>
          )}
        </form>
      </div>
    </Modal>
  );
}
