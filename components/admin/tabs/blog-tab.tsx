'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { blogPostSchema } from '@/lib/validation';
import { slugify } from '@/lib/site-utils';
import type { BlogPost } from '@/lib/queries';
import { apiJson, linesToArr } from '../api';
import { Field, Modal, Toggle, useToast } from '../ui';
import { MediaField } from '../media-picker';
import { CrudTabFrame, ItemRowCard } from './crud-base';

interface SecState { heading: string; parasText: string; image: string; imageAlt: string }

export function BlogTab({ canWrite, canDelete }: { canWrite: boolean; canDelete: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<BlogPost | null | 'new'>(null);
  const [f, setF] = useState({
    title: '', slug: '', category: 'Travel Guides', excerpt: '', coverImage: '/images/hero/dal-sunset.webp',
    readMinutes: 6, publishedDate: new Date().toISOString().slice(0, 10), author: 'Team Sameer Kashmiri Tour & Travels',
    intro: '', sections: [] as SecState[], tips: '', faqs: [] as { q: string; a: string }[], tags: '',
    featured: false, enabled: true
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  function openForm(p: BlogPost | null) {
    if (p) {
      setF({
        title: p.title, slug: p.slug, category: p.category, excerpt: p.excerpt, coverImage: p.coverImage,
        readMinutes: p.readMinutes, publishedDate: p.publishedDate, author: p.author, intro: p.intro,
        sections: (p.sections || []).map((s) => ({ heading: s.heading, parasText: (s.paragraphs || []).join('\n\n'), image: s.image || '', imageAlt: s.imageAlt || '' })),
        tips: (p.tips || []).join('\n'), faqs: (p.faqs || []).map((x) => ({ ...x })), tags: (p.tags || []).join(', '),
        featured: p.featured, enabled: p.enabled
      });
      setSlugTouched(true);
    } else {
      setF({
        title: '', slug: '', category: 'Travel Guides', excerpt: '', coverImage: '/images/hero/dal-sunset.webp',
        readMinutes: 6, publishedDate: new Date().toISOString().slice(0, 10), author: 'Team Sameer Kashmiri Tour & Travels',
        intro: '', sections: [{ heading: 'First Section Heading', parasText: '', image: '', imageAlt: '' }], tips: '', faqs: [], tags: '',
        featured: false, enabled: true
      });
      setSlugTouched(false);
    }
    setEditing(p || 'new');
  }

  useEffect(() => {
    if (!slugTouched) setF((prev) => ({ ...prev, slug: slugify(prev.title) }));
  }, [f.title, slugTouched]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const payload = {
      ...f,
      readMinutes: Number(f.readMinutes),
      sections: f.sections.map((s) => ({ heading: s.heading, paragraphs: s.parasText.split(/\n\n+/).map((p) => p.trim()).filter(Boolean), image: s.image, imageAlt: s.imageAlt })),
      tips: linesToArr(f.tips),
      tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 20)
    };
    const parsed = blogPostSchema.safeParse(payload);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      notify(`${first.path.join(' · ') || 'Form'}: ${first.message}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const editingObj = editing !== 'new' ? editing : null;
      const res = await apiJson<{ item: BlogPost }>(
        editingObj ? `/api/admin/blog/${editingObj.id}` : '/api/admin/blog',
        editingObj ? 'PUT' : 'POST',
        payload
      );
      setItems((prev) => editingObj ? prev.map((p) => (p.id === res.item.id ? res.item : p)) : [...prev, res.item]);
      notify('Blog story saved live!', 'success');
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
        title="Blog & Travel Stories"
        subtitle="10 travel guides and field stories on /blog — edit copy, photos, tips and reader FAQs."
        addLabel="Write New Story"
        api="blog"
        items={items}
        setItems={setItems}
        canWrite={canWrite}
        canDelete={canDelete}
        onEdit={(it) => openForm(it)}
        searchText={(p) => `${p.title} ${p.category} ${p.excerpt} ${p.tags.join(' ')}`}
        filterLabel="All Topics"
        filterOptions={Array.from(new Set(items.map((p) => p.category)))}
        filterOf={(p) => p.category}
        renderItem={(p, h) => (
          <ItemRowCard
            image={p.coverImage}
            title={p.title}
            subtitle={p.excerpt}
            badge={p.category}
            meta={`${p.readMinutes} min read · Published ${p.publishedDate} · ${p.sections.length} sections`}
            enabled={p.enabled}
            canWrite={canWrite}
            onToggleEnabled={h.toggleEnabled}
            onEdit={h.edit}
            onDelete={canDelete ? h.requestDelete : undefined}
            viewLiveHref={`/blog/${p.slug}`}
          />
        )}
      />

      {editing !== null && (
        <Modal open onClose={() => setEditing(null)} title={editing === 'new' ? 'Write New Story' : `Edit ${(editing as BlogPost).title}`} wide>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Story Title *" className="sm:col-span-2"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} required className="field-input" /></Field>
              <Field label="URL Slug"><input value={f.slug} onChange={(e) => { setSlugTouched(true); setF({ ...f, slug: slugify(e.target.value) }); }} className="field-input font-mono text-xs" /></Field>
              <Field label="Category"><input value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} className="field-input" /></Field>
              <Field label="Read Minutes"><input type="number" min={1} max={120} value={f.readMinutes} onChange={(e) => setF({ ...f, readMinutes: Number(e.target.value) })} className="field-input" /></Field>
              <Field label="Publish Date"><input type="date" value={f.publishedDate} onChange={(e) => setF({ ...f, publishedDate: e.target.value })} className="field-input" /></Field>
              <Field label="Author" className="sm:col-span-2"><input value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} className="field-input" /></Field>
            </div>
            <MediaField label="Cover Photo" value={f.coverImage} onChange={(u) => setF({ ...f, coverImage: u })} defaultCategory="general" />
            <Field label="Excerpt (card summary)"><textarea value={f.excerpt} onChange={(e) => setF({ ...f, excerpt: e.target.value })} rows={2} className="field-input" /></Field>
            <Field label="Intro Paragraph"><textarea value={f.intro} onChange={(e) => setF({ ...f, intro: e.target.value })} rows={3} className="field-input" /></Field>

            {/* Sections builder */}
            <div className="rounded-2xl border border-emerald-900/15 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-bold text-[#0E3B2E]">Article Sections ({f.sections.length})</h3>
                <button type="button" onClick={() => setF({ ...f, sections: [...f.sections, { heading: '', parasText: '', image: '', imageAlt: '' }] })} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#0E3B2E]"><Plus className="h-3.5 w-3.5" /> Add Section</button>
              </div>
              <div className="space-y-4">
                {f.sections.map((s, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0E3B2E]">Section {i + 1}</span>
                      <div className="flex gap-1">
                        <button type="button" disabled={i === 0} onClick={() => { const a = [...f.sections]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setF({ ...f, sections: a }); }} className="rounded p-1 text-slate-600 disabled:opacity-30" aria-label="Move section up"><ArrowUp className="h-3.5 w-3.5" /></button>
                        <button type="button" disabled={i === f.sections.length - 1} onClick={() => { const a = [...f.sections]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; setF({ ...f, sections: a }); }} className="rounded p-1 text-slate-600 disabled:opacity-30" aria-label="Move section down"><ArrowDown className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => setF({ ...f, sections: f.sections.filter((_, idx) => idx !== i) })} className="rounded p-1 text-red-600" aria-label="Delete section"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                    <input value={s.heading} onChange={(e) => setF({ ...f, sections: f.sections.map((x, idx) => idx === i ? { ...x, heading: e.target.value } : x) })} placeholder="Section heading" className="field-input mt-2 font-semibold" />
                    <textarea value={s.parasText} onChange={(e) => setF({ ...f, sections: f.sections.map((x, idx) => idx === i ? { ...x, parasText: e.target.value } : x) })} rows={4} placeholder="Paragraphs (separate with an empty line)" className="field-input mt-2 text-xs" />
                    <MediaField label="Optional Section Photo" value={s.image} onChange={(u) => setF({ ...f, sections: f.sections.map((x, idx) => idx === i ? { ...x, image: u } : x) })} />
                    {s.image && (
                      <input value={s.imageAlt} onChange={(e) => setF({ ...f, sections: f.sections.map((x, idx) => idx === i ? { ...x, imageAlt: e.target.value } : x) })} placeholder="Describe this photo for accessibility (alt text)" className="field-input mt-2 text-xs" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Field label="Insider Tips (one per line)"><textarea value={f.tips} onChange={(e) => setF({ ...f, tips: e.target.value })} rows={4} className="field-input" /></Field>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600">Reader FAQs ({f.faqs.length})</span>
                <button type="button" onClick={() => setF({ ...f, faqs: [...f.faqs, { q: '', a: '' }] })} className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-[#0E3B2E]">+ Add FAQ</button>
              </div>
              <div className="space-y-3">
                {f.faqs.map((fq, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 p-3">
                    <div className="flex items-center justify-between">
                      <input value={fq.q} onChange={(e) => setF({ ...f, faqs: f.faqs.map((x, idx) => idx === i ? { ...x, q: e.target.value } : x) })} placeholder="Question" className="field-input mr-2 py-2 text-xs font-semibold" />
                      <button type="button" onClick={() => setF({ ...f, faqs: f.faqs.filter((_, idx) => idx !== i) })} aria-label="Remove FAQ" className="text-red-500"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <textarea value={fq.a} onChange={(e) => setF({ ...f, faqs: f.faqs.map((x, idx) => idx === i ? { ...x, a: e.target.value } : x) })} rows={2} placeholder="Answer" className="field-input mt-2 text-xs" />
                  </div>
                ))}
              </div>
            </div>

            <Field label="Tags (comma separated)"><input value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} className="field-input" placeholder="Kashmir Travel Tips, Gulmarg, Winter" /></Field>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-emerald-50/60 p-4">
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.enabled} onChange={(v) => setF({ ...f, enabled: v })} label="Enabled" /> Published (visible on /blog)</label>
              <label className="flex items-center gap-3 text-sm font-bold text-[#0E3B2E]"><Toggle checked={f.featured} onChange={(v) => setF({ ...f, featured: v })} label="Featured" /> Featured</label>
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-2.5 text-sm font-bold text-white disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Story
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
