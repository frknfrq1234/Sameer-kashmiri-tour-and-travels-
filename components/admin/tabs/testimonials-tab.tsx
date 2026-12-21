'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Star } from 'lucide-react';
import { testimonialSchema } from '@/lib/validation';
import type { Testimonial } from '@/lib/queries';
import { apiJson } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

export function TestimonialsTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [editing, setEditing] = useState<Testimonial | null | 'new'>(null);
  const [f, setF] = useState({
    name: '', location: '', rating: 5, review: '', trip: 'Kashmir Family Holiday', image: '',
    enabled: true, featured: true, sortOrder: 0
  });
  const [saving, setSaving] = useState(false);

  function openForm(t: Testimonial | null) {
    if (t) {
      setF({ name: t.name, location: t.location, rating: t.rating, review: t.review, trip: t.trip, image: t.image || '', enabled: t.enabled, featured: t.featured, sortOrder: t.sortOrder });
    } else {
      setF({ name: '', location: '', rating: 5, review: '', trip: 'Kashmir Family Holiday', image: '', enabled: true, featured: true, sortOrder: items.length + 1 });
    }
    setEditing(t || 'new');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...f, rating: Number(f.rating), sortOrder: Number(f.sortOrder) };
    const parsed = testimonialSchema.safeParse(payload);
    if (!parsed.success) {
      notify(parsed.error.issues[0]?.message || 'Check the fields.', 'error');
      return;
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Testimonial }>(
        editingObj ? `/api/admin/testimonials/${editingObj.id}` : '/api/admin/testimonials',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((t) => (t.id === res.item.id ? res.item : t)) : [...prev, res.item]);
      notify('Testimonial saved live!', 'success');
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <CrudTabFrame
        title="Guest Testimonials"
        subtitle="Reviews displayed on the homepage testimonial section."
        addLabel="Add Testimonial"
        api="testimonials"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(t) => `${t.name} ${t.location} ${t.review} ${t.trip}`}
        renderItem={(t, h) => (
          <ItemRowCard
            image={t.image || undefined}
            title={t.name}
            subtitle={`“${t.review}”`}
            badge={<span className="inline-flex items-center gap-0.5"><Star className="h-2.5 w-2.5 fill-current" /> {t.rating}</span>}
            meta={`${t.location}${t.trip ? ` · ${t.trip}` : ''} · Order ${t.sortOrder}`}
            enabled={t.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref="/"
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Testimonial' : `Edit Review by ${(editing as Testimonial).name}`}>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Traveller Name *"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required className="field-input" /></Field>
              <Field label="City / Location"><input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} className="field-input" placeholder="Mumbai, India" /></Field>
              <Field label="Rating (1–5)"><input type="number" min={1} max={5} step={0.5} value={f.rating} onChange={(e) => setF({ ...f, rating: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Trip Type Label"><input value={f.trip} onChange={(e) => setF({ ...f, trip: e.target.value })} className="field-input" placeholder="Honeymoon in Kashmir" /></Field>
              <Field label="Order"><input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} className="field-input" /></Field>
            </div>
            <Field label="Review Text *"><textarea value={f.review} onChange={(e) => setF({ ...f, review: e.target.value })} rows={4} required className="field-input" /></Field>
            <MediaField label="Traveller Photo (optional)" value={f.image} onChange={(u) => setF({ ...f, image: u })} />
            <div className="flex items-center gap-6 rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Visible</label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Featured" /> Featured</label>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Review
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
