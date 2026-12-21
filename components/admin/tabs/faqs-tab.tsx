'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { faqSchema } from '@/lib/validation';
import type { Faq } from '@/lib/queries';
import { apiJson } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { CrudTabFrame } from './crud-base';

export function FaqsTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<Faq[]>([]);
  const [editing, setEditing] = useState<Faq | null | 'new'>(null);
  const [f, setF] = useState({ question: '', answer: '', category: 'General', enabled: true, sortOrder: 0 });
  const [saving, setSaving] = useState(false);

  function openForm(fq: Faq | null) {
    setF(fq ? { question: fq.question, answer: fq.answer, category: fq.category, enabled: fq.enabled, sortOrder: fq.sortOrder } : { question: '', answer: '', category: 'General', enabled: true, sortOrder: items.length + 1 });
    setEditing(fq || 'new');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = { ...f, sortOrder: Number(f.sortOrder) };
    const parsed = faqSchema.safeParse(payload);
    if (!parsed.success) { notify(parsed.error.issues[0]?.message || 'Check fields.', 'error'); return; }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: Faq }>(
        editingObj ? `/api/admin/faqs/${editingObj.id}` : '/api/admin/faqs',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((x) => (x.id === res.item.id ? res.item : x)) : [...prev, res.item]);
      notify('FAQ saved live!', 'success');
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
        title="FAQs (Questions & Answers)"
        subtitle="Frequently asked questions shown on the homepage and helpful information accordion."
        addLabel="Add FAQ"
        api="faqs"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(x) => `${x.question} ${x.answer} ${x.category}`}
        filterLabel="All Topics"
        filterOptions={Array.from(new Set(items.map((x) => x.category)))}
        filterOf={(x) => x.category}
        renderItem={(fq, h) => (
          <div className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-start ${fq.enabled ? 'border-slate-200' : 'border-slate-200 opacity-70'}`}>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-bold text-slate-900">{fq.question}</h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">{fq.category}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{fq.answer}</p>
              <p className="mt-2 text-[11px] text-slate-400">Order: {fq.sortOrder} · {fq.enabled ? 'Visible publicly' : 'Hidden'}</p>
            </div>
            <div className="flex items-center gap-3">
              {canWrite && <Toggle small checked={fq.enabled} onChange={h.toggleEnabled} label={`Toggle ${fq.question}`} />}
              <button type="button" onClick={h.edit} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0E3B2E]">Edit</button>
              {canDelete && <button type="button" onClick={h.requestDelete} className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600">Delete</button>}
            </div>
          </div>
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Add FAQ' : 'Edit FAQ'}>
          <form onSubmit={submit} className="space-y-4">
            <Field label="Question *"><input value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} required className="field-input" /></Field>
            <Field label="Answer *"><textarea value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} rows={6} required className="field-input" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Topic Category"><input value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="field-input" placeholder="Booking / Weather / General" /></Field>
              <Field label="Display Order"><input type="number" value={f.sortOrder} onChange={(e) => setF({ ...f, sortOrder: Number(e.target.value) })} className="field-input" /></Field>
            </div>
            <label className="flex items-center gap-3 rounded-xl bg-emerald-50/60 p-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Show on website</label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save FAQ
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
