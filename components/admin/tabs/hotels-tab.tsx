'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { hotelSchema } from '@/lib/validation';
import { HOTEL_CATEGORIES_FORM } from '@/lib/permissions';
import { slugify, formatINR } from '@/lib/site-utils';
import type { Hotel } from '@/lib/queries';
import { apiJson, arrToLines, linesToArr } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { GalleryImagesField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

export function HotelsTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Hotel[]>([]);
  const [editing, setEditing] = useState<Hotel | null | 'new'>(null);
  const [f, setF] = useState({
    name: '', slug: '', location: 'Srinagar', category: '3★ Deluxe', stars: 3, rating: 4.5, reviewsCount: 50,
    pricePerNight: 4500, roomCategories: [{ name: 'Deluxe Room', price: 4500, occupancy: '2 Adults' }] as { name: string; price: number; occupancy: string }[],
    facilities: '', images: [] as string[], description: '', address: '', featured: false, enabled: true
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  function openForm(h: Hotel | null) {
    if (h) {
      setF({
        name: h.name, slug: h.slug, location: h.location, category: h.category, stars: h.stars, rating: h.rating, reviewsCount: h.reviewsCount,
        pricePerNight: h.pricePerNight, roomCategories: h.roomCategories || [], facilities: arrToLines(h.facilities),
        images: h.images || [], description: h.description, address: h.address || '', featured: h.featured, enabled: h.enabled
      });
      setSlugTouched(true);
    } else {
      setF({
        name: '', slug: '', location: 'Srinagar', category: '3★ Deluxe', stars: 3, rating: 4.5, reviewsCount: 50,
        pricePerNight: 4500, roomCategories: [{ name: 'Deluxe Room', price: 4500, occupancy: '2 Adults' }],
        facilities: 'Wi-Fi\nHeating\nRoom Service', images: ['/images/hotels/room-warm-mountain.webp'], description: '', address: '', featured: false, enabled: true
      });
      setSlugTouched(false);
    }
    setEditing(h || 'new');
  }

  useEffect(() => {
    if (!slugTouched) setF((prev) => ({ ...prev, slug: slugify(prev.name) }));
  }, [f.name, slugTouched]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...f, stars: Number(f.stars), rating: Number(f.rating), reviewsCount: Number(f.reviewsCount), pricePerNight: Number(f.pricePerNight),
      facilities: linesToArr(f.facilities), images: f.images.length ? f.images : ['/images/hotels/room-warm-mountain.webp']
    };
    const parsed = hotelSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Hotel }>(
        editingObj ? `/api/admin/hotels/${editingObj.id}` : '/api/admin/hotels',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((h) => (h.id === res.item.id ? res.item : h)) : [...prev, res.item]);
      notify('Hotel listing saved live!', 'success');
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save hotel.', 'error');
    } finally {
      setSaving(false);
    }
  }

  const cats = Array.from(new Set(items.map((h) => h.category)));

  return (
    <>
      <CrudTabFrame
        title="Hotels & Stays"
        subtitle="Sample reference hotel and houseboat cards shown on /hotels (labelled Sample Listing on public pages)."
        addLabel="Add Hotel / Houseboat"
        api="hotels"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(h) => `${h.name} ${h.location} ${h.category}`}
        filterLabel="All Categories"
        filterOptions={cats}
        filterOf={(h) => h.category}
        renderItem={(h, helpers) => (
          <ItemRowCard
            image={h.images[0]}
            title={h.name}
            subtitle={`${h.location} · ${h.category} · ${h.description.slice(0, 110)}`}
            badge={h.pricePerNight ? `${formatINR(h.pricePerNight)}/night` : 'On Request'}
            meta={`${'★'.repeat(h.stars)} · Rating ${h.rating} · ${h.roomCategories.length} room types`}
            enabled={h.enabled}
            canWrite={canWrite}
            onToggleEnabled={helpers.toggleEnabled}
            onEdit={helpers.edit}
            onDelete={canDelete ? helpers.requestDelete : undefined}
            viewLiveHref="/hotels"
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Hotel / Houseboat' : `Edit ${(editing as Hotel).name}`} wide>
          <form onSubmit={submit} className="space-y-5">
            <div className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900 ring-1 ring-sky-200">
              Hotel listings on the public site carry a transparent <strong>“Sample Listing”</strong> note so guests know hotel availability &amp; exact rates are confirmed on enquiry.
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Property Name *"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required className="field-input" /></Field>
              <Field label="Slug"><input value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} className="field-input font-mono text-xs" /></Field>
              <Field label="Location"><input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} className="field-input" placeholder="Srinagar" /></Field>
              <Field label="Category">
                <input list="hotel-form-cats" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="field-input" />
                <datalist id="hotel-form-cats">{HOTEL_CATEGORIES_FORM.map((c) => <option key={c} value={c} />)}</datalist>
              </Field>
              <Field label="Stars (1–5)"><input type="number" min={1} max={5} value={f.stars} onChange={(e) => setF({ ...f, stars: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Indicative Price Per Night (₹)"><input type="number" min={0} value={f.pricePerNight} onChange={(e) => setF({ ...f, pricePerNight: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Guest Rating (1–5)"><input type="number" min={1} max={5} step={0.1} value={f.rating} onChange={(e) => setF({ ...f, rating: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Reviews Count"><input type="number" min={0} value={f.reviewsCount} onChange={(e) => setF({ ...f, reviewsCount: Number(e.target.value) })} className="field-input" /></Field>
            </div>
            <GalleryImagesField label="Property Photos (first photo is card cover)" values={f.images} onChange={(images) => setF({ ...f, images })} max={10} />
            <Field label="Description"><textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} rows={3} className="field-input" /></Field>
            <Field label="Address / Area Note"><input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} className="field-input" /></Field>
            <Field label="Facilities (one per line)"><textarea value={f.facilities} onChange={(e) => setF({ ...f, facilities: e.target.value })} rows={4} className="field-input" /></Field>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Room Categories &amp; Indicative Rates</span>
                <button type="button" onClick={() => setF({ ...f, roomCategories: [...f.roomCategories, { name: 'Deluxe Room', price: f.pricePerNight || 4500, occupancy: '2 Adults' }] })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#0E3B2E]">
                  <Plus className="h-3 w-3" /> Add Room
                </button>
              </div>
              <div className="space-y-2">
                {f.roomCategories.map((r, i) => (
                  <div key={i} className="grid grid-cols-12 items-center gap-2">
                    <input value={r.name} onChange={(e) => setF({ ...f, roomCategories: f.roomCategories.map((x, idx) => idx === i ? { ...x, name: e.target.value } : x) })} placeholder="Room name" className="field-input col-span-5 py-2 text-xs" />
                    <input type="number" min={0} value={r.price} onChange={(e) => setF({ ...f, roomCategories: f.roomCategories.map((x, idx) => idx === i ? { ...x, price: Number(e.target.value) } : x) })} placeholder="₹ Price" className="field-input col-span-3 py-2 text-xs" />
                    <input value={r.occupancy} onChange={(e) => setF({ ...f, roomCategories: f.roomCategories.map((x, idx) => idx === i ? { ...x, occupancy: e.target.value } : x) })} placeholder="2 Adults" className="field-input col-span-3 py-2 text-xs" />
                    <button type="button" onClick={() => setF({ ...f, roomCategories: f.roomCategories.filter((_, idx) => idx !== i) })} aria-label="Remove room" className="col-span-1 flex justify-center text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Enabled</label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Featured" /> Featured</label>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Hotel
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
