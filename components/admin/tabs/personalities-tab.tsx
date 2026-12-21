'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { personalitySchema } from '@/lib/validation';
import type { Personality } from '@/lib/queries';
import { apiJson } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

const DISCLAIMER =
  'Artistic illustration (AI-generated interpretation) — not an authentic historical photograph. No contemporary photographs exist for these historical figures.';

interface SourceRow { label: string; url: string }

export function PersonalitiesTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Personality[]>([]);
  const [editing, setEditing] = useState<Personality | null | 'new'>(null);
  const [f, setF] = useState({
    name: '', era: '', field: '', category: 'Poetry & Literature', shortSummary: '',
    bioText: '', achievements: '', contribution: '', portraitImage: '', portraitAlt: '',
    sources: [] as SourceRow[], notesOnSources: '', featured: true, enabled: true, sortOrder: 0
  });
  const [saving, setSaving] = useState(false);

  function openForm(p: Personality | null) {
    if (p) {
      setF({
        name: p.name, era: p.era, field: p.field, category: p.category, shortSummary: p.shortSummary,
        bioText: p.biography.join('\n\n'), achievements: p.achievements.join('\n'), contribution: p.contribution.join('\n'),
        portraitImage: p.portraitImage, portraitAlt: p.portraitAlt, sources: p.sources.map((s) => ({ ...s })),
        notesOnSources: p.notesOnSources, featured: p.featured, enabled: p.enabled, sortOrder: p.sortOrder
      });
    } else {
      setF({
        name: '', era: '', field: '', category: 'Poetry & Literature', shortSummary: '', bioText: '', achievements: '', contribution: '',
        portraitImage: '/images/legends/kalhana.webp', portraitAlt: '', sources: [], notesOnSources: '',
        featured: true, enabled: true, sortOrder: items.length + 1
      });
    }
    setEditing(p || 'new');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      name: f.name, era: f.era, field: f.field, category: f.category, shortSummary: f.shortSummary,
      biography: f.bioText.split(/\n\n+/).map((s) => s.trim()).filter(Boolean),
      achievements: f.achievements.split('\n').map((s) => s.trim()).filter(Boolean),
      contribution: f.contribution.split('\n').map((s) => s.trim()).filter(Boolean),
      portraitImage: f.portraitImage,
      portraitAlt: f.portraitAlt.trim() || `Artistic AI-generated illustration of ${f.name}`,
      sources: f.sources.filter((s) => s.label.trim() || s.url.trim()),
      notesOnSources: f.notesOnSources, featured: f.featured, enabled: f.enabled, sortOrder: Number(f.sortOrder)
    };
    const parsed = personalitySchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    for (const s of payload.sources) {
      if (!/^https?:\/\//i.test(s.url)) {
        notify(`Source "${s.label}" must have a valid http(s):// URL.`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Personality }>(
        editingObj ? `/api/admin/personalities/${editingObj.id}` : '/api/admin/personalities',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((p) => (p.id === res.item.id ? res.item : p)) : [...prev, res.item]);
      notify('Legends profile saved live!', 'success');
      setEditing(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save profile.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <CrudTabFrame
        title="Legends of Kashmir"
        subtitle="Historical philosophers, scholars, poets, engineers and rulers featured on /legends-of-kashmir."
        addLabel="Add Personality"
        api="personalities"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(p) => `${p.name} ${p.era} ${p.field} ${p.category}`}
        filterLabel="All Fields"
        filterOptions={Array.from(new Set(items.map((p) => p.category)))}
        filterOf={(p) => p.category}
        renderItem={(p, h) => (
          <ItemRowCard
            image={p.portraitImage}
            title={p.name}
            subtitle={`${p.field} — ${p.shortSummary}`}
            badge={p.era}
            meta={`Order: ${p.sortOrder} · ${p.sources.length} cited source(s)`}
            enabled={p.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref="/legends-of-kashmir"
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add Legend' : `Edit ${(editing as Personality).name}`} wide>
          <form onSubmit={submit} className="space-y-5">
            <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-xs leading-relaxed text-amber-950 ring-1 ring-amber-200">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <p className="font-bold">Accuracy &amp; Ethical Portrait Policy</p>
                <p className="mt-1">Cite reliable sources below and keep claims aligned with them. The AI-illustration disclaimer is printed automatically on the intro box and on EVERY card:</p>
                <p className="mt-2 font-mono text-[11px] italic">“{DISCLAIMER}”</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Full Name *"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required className="field-input" /></Field>
              <Field label="Era (e.g. c. 10th century CE)"><input value={f.era} onChange={(e) => setF({ ...f, era: e.target.value })} className="field-input" /></Field>
              <Field label="Field / Known For"><input value={f.field} onChange={(e) => setF({ ...f, field: e.target.value })} className="field-input" placeholder="Sanskrit Poet, Philosopher &amp; Aesthetician" /></Field>
              <Field label="Category Group"><input value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="field-input" placeholder="Scholars, Saints &amp; Poets" /></Field>
              <Field label="Sort Order (position on page)"><input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} className="field-input" /></Field>
            </div>

            <MediaField label="Portrait Illustration" value={f.portraitImage} onChange={(u) => setF({ ...f, portraitImage: u })} defaultCategory="general" hint="4:5 portrait images work best." />
            <Field label="Portrait Alt Text (accessibility)"><input value={f.portraitAlt} onChange={(e) => setF({ ...f, portraitAlt: e.target.value })} placeholder="Artistic AI-generated illustration of …" className="field-input" /></Field>
            <Field label="Short Card Summary"><textarea value={f.shortSummary} onChange={(e) => setF({ ...f, shortSummary: e.target.value })} rows={2} className="field-input" /></Field>
            <Field label="Biography (separate paragraphs with an empty line)" hint="Shown in chronological, sourced prose inside the popup bio.">
              <textarea value={f.bioText} onChange={(e) => setF({ ...f, bioText: e.target.value })} rows={8} className="field-input" />
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Key Achievements (one per line)"><textarea value={f.achievements} onChange={(e) => setF({ ...f, achievements: e.target.value })} rows={5} className="field-input" /></Field>
              <Field label="Contribution & Legacy (one point per line)"><textarea value={f.contribution} onChange={(e) => setF({ ...f, contribution: e.target.value })} rows={5} className="field-input" /></Field>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">External Sources ({f.sources.length})</span>
                <button type="button" onClick={() => setF({ ...f, sources: [...f.sources, { label: '', url: 'https://' }] })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#0E3B2E]">
                  <Plus className="h-3 w-3" /> Add Source
                </button>
              </div>
              <div className="space-y-2">
                {f.sources.map((s, i) => (
                  <div key={i} className="grid grid-cols-12 items-center gap-2">
                    <input value={s.label} onChange={(e) => setF({ ...f, sources: f.sources.map((x, idx) => idx === i ? { ...x, label: e.target.value } : x) })} placeholder="Source name (e.g. Encyclopaedia Britannica)" className="field-input col-span-12 py-2 text-xs sm:col-span-4" />
                    <input value={s.url} onChange={(e) => setF({ ...f, sources: f.sources.map((x, idx) => idx === i ? { ...x, url: e.target.value } : x) })} placeholder="https://…" className="field-input col-span-10 py-2 font-mono text-xs sm:col-span-7" />
                    <button type="button" onClick={() => setF({ ...f, sources: f.sources.filter((_, idx) => idx !== i) })} aria-label="Remove source" className="col-span-2 flex justify-center text-red-500 hover:text-red-700 sm:col-span-1"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
            </div>

            <Field label="Notes on Sources (historical caveats / dates nuance)" hint="Shown transparently to readers below sources.">
              <textarea value={f.notesOnSources} onChange={(e) => setF({ ...f, notesOnSources: e.target.value })} rows={3} className="field-input" />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Visible on page</label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Featured" /> Featured</label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Profile
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
