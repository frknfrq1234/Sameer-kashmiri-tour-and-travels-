'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { PACKAGE_CATEGORIES, HOTEL_CATEGORIES_FORM } from '@/lib/permissions';
import { packageSchema } from '@/lib/validation';
import { slugify, formatINR } from '@/lib/site-utils';
import type { TourPackage } from '@/lib/queries';
import { apiJson, arrToLines, linesToArr } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField, GalleryImagesField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

interface DayRow { day: number; title: string; description: string; meals: string; stay: string }

interface FormState {
  name: string; slug: string; category: string; price: number; originalPrice: string;
  nights: number; days: number; route: string; shortDescription: string; description: string;
  image: string; images: string[]; hotelCategory: string; hotelInfo: string; transportDetails: string; meals: string;
  itinerary: DayRow[]; activities: string; inclusions: string; exclusions: string; terms: string;
  badge: string; rating: number; featured: boolean; enabled: boolean;
}

const EMPTY: FormState = {
  name: '', slug: '', category: PACKAGE_CATEGORIES[0], price: 25900, originalPrice: '',
  nights: 5, days: 6, route: 'Srinagar – Gulmarg – Pahalgam – Srinagar', shortDescription: '', description: '',
  image: '/images/packages/family-meadow.webp', images: [], hotelCategory: '3★ Deluxe',
  hotelInfo: '4★/3★ handpicked hotels in Srinagar and Pahalgam with daily breakfast.',
  transportDetails: 'Private sedan for airport transfers and all sightseeing as per itinerary.',
  meals: 'Daily Breakfast and Dinner (MAP plan).',
  itinerary: [{ day: 1, title: 'Arrival in Srinagar', description: 'Pickup from Srinagar Airport, hotel check-in and relaxed evening at leisure.', meals: 'Dinner', stay: 'Srinagar' }],
  activities: 'Shikara ride on Dal Lake\nGulmarg Gondola tickets (assistance)',
  inclusions: 'Airport pickup & drop', exclusions: 'Flight tickets\nGondola tickets (unless stated)',
  terms: 'Standard booking terms apply. Peak season rates vary on request.',
  badge: '', rating: 4.8, featured: false, enabled: true
};

function toForm(p: TourPackage): FormState {
  return {
    name: p.name, slug: p.slug, category: p.category, price: p.price, originalPrice: p.originalPrice ? String(p.originalPrice) : '',
    nights: p.nights, days: p.days, route: p.route, shortDescription: p.shortDescription, description: p.description,
    image: p.image, images: p.images || [], hotelCategory: p.hotelCategory, hotelInfo: p.hotelInfo, transportDetails: p.transportDetails, meals: p.meals,
    itinerary: (p.itinerary || []).map((d) => ({ day: d.day, title: d.title, description: d.description, meals: d.meals || '', stay: d.stay || '' })),
    activities: arrToLines(p.activities), inclusions: arrToLines(p.inclusions), exclusions: arrToLines(p.exclusions),
    terms: p.terms, badge: p.badge, rating: p.rating, featured: p.featured, enabled: p.enabled
  };
}

export function PackagesTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const [items, setItems] = useState<TourPackage[]>([]);
  const [editing, setEditing] = useState<TourPackage | null | 'new'>(null);

  return (
    <>
      <CrudTabFrame
        title="Tour Packages"
        subtitle="Manage holiday packages shown on /packages and the homepage. Changes go live immediately."
        addLabel="Add New Package"
        api="packages"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => setEditing(it || 'new')}
        searchText={(p) => `${p.name} ${p.category} ${p.route} ${p.slug}`}
        filterLabel="All 8 Categories"
        filterOptions={[...PACKAGE_CATEGORIES]}
        filterOf={(p) => p.category}
        renderItem={(p, h) => (
          <ItemRowCard
            image={p.image}
            title={p.name}
            subtitle={`${p.nights}N/${p.days}D · ${p.category} · ${p.route}`}
            badge={formatINR(p.price)}
            meta={`${p.badge ? `Tag: ${p.badge} · ` : ''}${p.featured ? 'Featured on Home' : 'Regular listing'} · Slug: ${p.slug}`}
            enabled={p.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref={`/package/${p.slug}`}
          />
        )}
      />
      {editing !== null && (
        <PackageFormModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(saved, isNew) => {
            setItems((prev) => isNew ? [...prev, saved] : prev.map((p) => (p.id === saved.id ? saved : p)));
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function PackageFormModal({ initial, onClose, onSaved }: { initial: TourPackage | null; onClose: () => void; onSaved: (p: TourPackage, isNew: boolean) => void }) {
  const { notify } = useToast();
  const [f, setF] = useState<FormState>(initial ? toForm(initial) : { ...EMPTY, slug: '' });
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((prev) => ({ ...prev, [k]: v }));

  useEffect(() => {
    if (!slugEdited) setF((prev) => ({ ...prev, slug: slugify(prev.name), days: Number(prev.nights || 0) + 1 }));
  }, [f.name, f.nights, slugEdited]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...f,
      price: Number(f.price),
      originalPrice: f.originalPrice.trim() ? Number(f.originalPrice) : null,
      nights: Number(f.nights), days: Number(f.days), rating: Number(f.rating),
      activities: linesToArr(f.activities), inclusions: linesToArr(f.inclusions), exclusions: linesToArr(f.exclusions),
      itinerary: f.itinerary.map((d, idx) => ({ ...d, day: idx + 1 }))
    };
    const parsed = packageSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiJson<{ item: TourPackage }>(
        initial ? `/api/admin/packages/${initial.id}` : '/api/admin/packages',
        initial ? 'PUT' : 'POST',
        payload
      );
      onSaved(res.item, !initial);
      notify(initial ? 'Package updated live!' : 'New package published!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save package.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? `Edit Package · ${initial.name}` : 'Add New Tour Package'} subtitle="Leave Enabled ON to publish immediately on /packages." wide>
      <form onSubmit={submit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Package Name *" className="sm:col-span-2">
            <input value={f.name} onChange={(e) => set('name', e.target.value)} required className="field-input" placeholder="e.g. Kashmir Family Delight" />
          </Field>
          <Field label="URL Slug" hint="Only lowercase letters, numbers and hyphens">
            <input value={f.slug} onChange={(e) => { setSlugEdited(true); set('slug', slugify(e.target.value)); }} className="field-input font-mono text-xs" />
          </Field>
          <Field label="Category (8 Official Categories)">
            <select value={f.category} onChange={(e) => set('category', e.target.value)} className="field-input">
              {[...PACKAGE_CATEGORIES].map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Selling Price (₹ per person)">
            <input type="number" min={0} value={f.price} onChange={(e) => set('price', Number(e.target.value))} className="field-input" />
          </Field>
          <Field label="Original Price (₹, optional for strikethrough)">
            <input type="number" min={0} value={f.originalPrice} onChange={(e) => set('originalPrice', e.target.value)} placeholder="Leave blank to hide strikethrough" className="field-input" />
          </Field>
          <Field label="Nights">
            <input type="number" min={0} max={60} value={f.nights} onChange={(e) => set('nights', Number(e.target.value))} className="field-input" />
          </Field>
          <Field label="Days">
            <input type="number" min={1} max={61} value={f.days} onChange={(e) => set('days', Number(e.target.value))} className="field-input" />
          </Field>
          <Field label="Route" className="sm:col-span-2">
            <input value={f.route} onChange={(e) => set('route', e.target.value)} className="field-input" placeholder="Srinagar – Gulmarg – Pahalgam – Srinagar" />
          </Field>
          <Field label="Rating (1–5)">
            <input type="number" min={1} max={5} step={0.1} value={f.rating} onChange={(e) => set('rating', Number(e.target.value))} className="field-input" />
          </Field>
          <Field label="Promo Badge (optional)">
            <input value={f.badge} onChange={(e) => set('badge', e.target.value)} className="field-input" placeholder="Bestseller / Early Bird Offer" />
          </Field>
        </div>

        <MediaField label="Main Cover Image" value={f.image} onChange={(u) => set('image', u)} defaultCategory="package" />
        <GalleryImagesField label="Extra Gallery Images" values={f.images} onChange={(arr) => set('images', arr)} />

        <div className="grid grid-cols-1 gap-4">
          <Field label="Short Description (cards)">
            <textarea value={f.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} rows={2} className="field-input" />
          </Field>
          <Field label="Full Description (package page)">
            <textarea value={f.description} onChange={(e) => set('description', e.target.value)} rows={4} className="field-input" />
          </Field>
        </div>

        {/* Itinerary Builder */}
        <div className="rounded-2xl border border-emerald-900/15 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-[#0E3B2E]">Day-by-Day Itinerary</h3>
            <button type="button" onClick={() => set('itinerary', [...f.itinerary, { day: f.itinerary.length + 1, title: '', description: '', meals: 'Breakfast & Dinner', stay: '' }])} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#0E3B2E] hover:bg-emerald-100">
              <Plus className="h-3.5 w-3.5" /> Add Day
            </button>
          </div>
          <div className="space-y-3">
            {f.itinerary.map((d, i) => (
              <div key={i} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0E3B2E]">Day {i + 1}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" disabled={i === 0} onClick={() => { const a = [...f.itinerary]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set('itinerary', a); }} className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30" aria-label="Move day up"><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" disabled={i === f.itinerary.length - 1} onClick={() => { const a = [...f.itinerary]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; set('itinerary', a); }} className="rounded p-1 text-slate-500 hover:bg-slate-200 disabled:opacity-30" aria-label="Move day down"><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => set('itinerary', f.itinerary.filter((_, idx) => idx !== i))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Remove day"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <input value={d.title} onChange={(e) => set('itinerary', f.itinerary.map((x, idx) => idx === i ? { ...x, title: e.target.value } : x))} placeholder="Day title (e.g. Srinagar to Gulmarg)" className="field-input mt-2 font-semibold" />
                <textarea value={d.description} onChange={(e) => set('itinerary', f.itinerary.map((x, idx) => idx === i ? { ...x, description: e.target.value } : x))} rows={2} placeholder="What travellers will see and do on this day…" className="field-input mt-2 text-xs" />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <input value={d.meals} onChange={(e) => set('itinerary', f.itinerary.map((x, idx) => idx === i ? { ...x, meals: e.target.value } : x))} placeholder="Meals (e.g. Breakfast, Dinner)" className="field-input text-xs" />
                  <input value={d.stay} onChange={(e) => set('itinerary', f.itinerary.map((x, idx) => idx === i ? { ...x, stay: e.target.value } : x))} placeholder="Overnight stay (e.g. Gulmarg)" className="field-input text-xs" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Hotel Category">
            <input list="hotel-cat-suggestions" value={f.hotelCategory} onChange={(e) => set('hotelCategory', e.target.value)} className="field-input" />
            <datalist id="hotel-cat-suggestions">
              {[...HOTEL_CATEGORIES_FORM, '3★ Deluxe', '4★ Premium', '5★ Luxury', 'Deluxe Houseboat'].map((c) => <option key={c} value={c} />)}
            </datalist>
          </Field>
          <Field label="Meals Included">
            <input value={f.meals} onChange={(e) => set('meals', e.target.value)} className="field-input" placeholder="Daily Breakfast & Dinner (MAP)" />
          </Field>
          <Field label="Hotel Information (text shown in hotel section)" className="sm:col-span-2">
            <textarea value={f.hotelInfo} onChange={(e) => set('hotelInfo', e.target.value)} rows={3} className="field-input" />
          </Field>
          <Field label="Transport Details" className="sm:col-span-2">
            <textarea value={f.transportDetails} onChange={(e) => set('transportDetails', e.target.value)} rows={2} className="field-input" />
          </Field>
          <Field label="Activities (one per line)">
            <textarea value={f.activities} onChange={(e) => set('activities', e.target.value)} rows={4} className="field-input" />
          </Field>
          <Field label="Inclusions (one per line)">
            <textarea value={f.inclusions} onChange={(e) => set('inclusions', e.target.value)} rows={4} className="field-input" />
          </Field>
          <Field label="Exclusions (one per line)">
            <textarea value={f.exclusions} onChange={(e) => set('exclusions', e.target.value)} rows={4} className="field-input" />
          </Field>
          <Field label="Package Terms & Conditions">
            <textarea value={f.terms} onChange={(e) => set('terms', e.target.value)} rows={4} className="field-input" />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50/60 p-4">
          <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]">
            <Toggle checked={f.enabled} onChange={(v) => set('enabled', v)} label="Enabled on public website" /> Enabled on public website
          </label>
          <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]">
            <Toggle checked={f.featured} onChange={(v) => set('featured', v)} label="Featured package" /> Featured on Homepage
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={onClose} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Package
          </button>
        </div>
      </form>
    </Modal>
  );
}
