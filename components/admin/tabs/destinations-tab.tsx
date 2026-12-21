'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { destinationSchema } from '@/lib/validation';
import { slugify } from '@/lib/site-utils';
import type { Destination } from '@/lib/queries';
import { apiJson, arrToLines, linesToArr } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField, GalleryImagesField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

const REGIONS = ['Central Kashmir', 'North Kashmir', 'South Kashmir'];

export function DestinationsTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Destination[]>([]);
  const [editing, setEditing] = useState<Destination | null | 'new'>(null);
  const [f, setF] = useState({
    name: '', slug: '', region: 'Central Kashmir', tagline: '', shortDescription: '', description: '',
    image: '/images/hero/pahalgam-valley.webp', gallery: [] as string[], bestTime: '', duration: '', distanceInfo: '', altitude: '',
    attractions: '', activities: '', featured: false, enabled: true, sortOrder: 0
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  const openForm = (d: Destination | null) => {
    if (d) {
      setF({
        name: d.name, slug: d.slug, region: d.region, tagline: d.tagline, shortDescription: d.shortDescription,
        description: d.description, image: d.image, gallery: d.gallery || [], bestTime: d.bestTime, duration: d.duration,
        distanceInfo: d.distanceInfo, altitude: d.altitude, attractions: arrToLines(d.attractions), activities: arrToLines(d.activities),
        featured: d.featured, enabled: d.enabled, sortOrder: d.sortOrder
      });
      setSlugTouched(true);
    } else {
      setF({
        name: '', slug: '', region: 'Central Kashmir', tagline: '', shortDescription: '', description: '',
        image: '/images/hero/pahalgam-valley.webp', gallery: [], bestTime: '', duration: '', distanceInfo: '', altitude: '',
        attractions: '', activities: '', featured: false, enabled: true, sortOrder: items.length + 1
      });
      setSlugTouched(false);
    }
    setEditing(d || 'new');
  };

  useEffect(() => {
    if (!slugTouched) setF((prev) => ({ ...prev, slug: slugify(prev.name) }));
  }, [f.name, slugTouched]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...f, sortOrder: Number(f.sortOrder),
      attractions: linesToArr(f.attractions), activities: linesToArr(f.activities)
    };
    const parsed = destinationSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Destination }>(
        editingObj ? `/api/admin/destinations/${editingObj.id}` : '/api/admin/destinations',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((d) => (d.id === res.item.id ? res.item : d)) : [...prev, res.item]);
      notify(editingObj ? 'Destination updated!' : 'New destination added!', 'success');
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save destination.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <CrudTabFrame
        title="Destinations"
        subtitle="16 signature places on /destinations and destination detail pages."
        addLabel="Add Destination"
        api="destinations"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(d) => `${d.name} ${d.region} ${d.tagline}`}
        filterLabel="All Regions"
        filterOptions={REGIONS}
        filterOf={(d) => d.region}
        renderItem={(d, h) => (
          <ItemRowCard
            image={d.image}
            title={d.name}
            subtitle={d.tagline || d.shortDescription}
            badge={d.region}
            meta={`Order: ${d.sortOrder} · ${d.duration || 'Kashmir'}`}
            enabled={d.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref={`/destination/${d.slug}`}
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Destination' : `Edit ${(editing as Destination).name}`} wide>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Destination Name *">
                <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required className="field-input" />
              </Field>
              <Field label="URL Slug">
                <input value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} className="field-input font-mono text-xs" />
              </Field>
              <Field label="Region">
                <select value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} className="field-input">
                  {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Sort Order">
                <input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} className="field-input" />
              </Field>
              <Field label="Tagline" className="sm:col-span-2">
                <input value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} className="field-input" />
              </Field>
            </div>
            <MediaField label="Main Destination Photo" value={f.image} onChange={(u) => setF({ ...f, image: u })} defaultCategory="destination" />
            <GalleryImagesField label="Destination Gallery Photos (shown in lightbox)" values={f.gallery} onChange={(gallery) => setF({ ...f, gallery })} max={15} />
            <Field label="Short Summary"><textarea value={f.shortDescription} onChange={(e) => setF({ ...f, shortDescription: e.target.value })} rows={2} className="field-input" /></Field>
            <Field label="Full Description"><textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} rows={5} className="field-input" /></Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Best Time to Visit"><input value={f.bestTime} onChange={(e) => setF({ ...f, bestTime: e.target.value })} className="field-input" /></Field>
              <Field label="Ideal Duration"><input value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} className="field-input" placeholder="1–2 days" /></Field>
              <Field label="Distance & Travel Info"><input value={f.distanceInfo} onChange={(e) => setF({ ...f, distanceInfo: e.target.value })} className="field-input" /></Field>
              <Field label="Altitude"><input value={f.altitude} onChange={(e) => setF({ ...f, altitude: e.target.value })} className="field-input" placeholder="~2,800 m" /></Field>
              <Field label="Attractions (one per line)"><textarea value={f.attractions} onChange={(e) => setF({ ...f, attractions: e.target.value })} rows={4} className="field-input" /></Field>
              <Field label="Activities (one per line)"><textarea value={f.activities} onChange={(e) => setF({ ...f, activities: e.target.value })} rows={4} className="field-input" /></Field>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Enabled (visible publicly)</label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Featured" /> Featured on Homepage</label>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Destination
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
