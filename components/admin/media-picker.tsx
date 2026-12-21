'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { Image as ImageIcon, Upload, Trash2, Search, FolderOpen, ArrowLeft, ArrowRight, Loader2, Plus } from 'lucide-react';
import { SITE_IMAGE_GROUPS } from '@/lib/site-presets';
import { apiJson } from './api';
import { Modal, useToast } from './ui';

interface LibraryItem {
  id: number;
  title: string;
  url: string;
  category: string;
  alt: string;
  size: number;
}

const CATEGORY_OPTIONS = [
  { value: 'general', label: 'General' },
  { value: 'hero', label: 'Hero Banners' },
  { value: 'destination', label: 'Destination' },
  { value: 'package', label: 'Package' },
  { value: 'hotel', label: 'Hotel' },
  { value: 'vehicle', label: 'Vehicle' }
];

export function MediaField({
  label = 'Photo',
  value,
  onChange,
  hint,
  defaultCategory = 'general'
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  defaultCategory?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <span className="field-label">{label}</span>
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:flex-row sm:items-center">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt={label} className="h-full w-full object-cover" onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0.25'; }} />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-slate-300"><ImageIcon className="h-8 w-8" /></div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="/images/… or https://…" className="field-input text-xs" aria-label={`${label} URL`} />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E3B2E] px-3 py-2 text-xs font-bold text-white hover:bg-[#0a2c23]">
              <FolderOpen className="h-3.5 w-3.5 text-[#C99A3B]" /> Choose or Upload Photo
            </button>
            {value && (
              <button type="button" onClick={() => onChange('')} className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 hover:text-red-600">
                <Trash2 className="h-3 w-3" /> Clear
              </button>
            )}
          </div>
          {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
        </div>
      </div>

      <MediaPickerModal open={open} onClose={() => setOpen(false)} onSelect={(url) => { onChange(url); setOpen(false); }} defaultCategory={defaultCategory} />
    </div>
  );
}

export function GalleryImagesField({
  label = 'Gallery Photos',
  values,
  onChange,
  max = 12
}: {
  label?: string;
  values: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  const [open, setOpen] = useState(false);
  const [urlText, setUrlText] = useState('');
  const { notify } = useToast();

  function move(idx: number, dir: -1 | 1) {
    const next = [...values];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  }

  return (
    <div>
      <span className="field-label">{label} ({values.length}/{max})</span>
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3">
        {values.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {values.map((url, i) => (
              <div key={i} className="group relative overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Gallery ${i + 1}`} className="aspect-[4/3] w-full object-cover" />
                <div className="flex items-center justify-between bg-white px-1.5 py-1">
                  <div className="flex gap-0.5">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move image earlier" className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-25"><ArrowLeft className="h-3 w-3" /></button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === values.length - 1} aria-label="Move image later" className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-25"><ArrowRight className="h-3 w-3" /></button>
                  </div>
                  <button type="button" onClick={() => onChange(values.filter((_, idx) => idx !== i))} aria-label="Remove image" className="rounded p-1 text-red-500 hover:bg-red-50"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-3 text-center text-xs text-slate-500">No extra photos added yet. Click below to add gallery images.</p>
        )}

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={() => setOpen(true)} disabled={values.length >= max} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0E3B2E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0a2c23] disabled:opacity-50">
            <Plus className="h-3.5 w-3.5 text-[#C99A3B]" /> Add from Library / Upload
          </button>
          <div className="flex flex-1 gap-2">
            <input type="text" value={urlText} onChange={(e) => setUrlText(e.target.value)} placeholder="Paste image URL directly…" className="field-input py-2 text-xs" />
            <button
              type="button"
              onClick={() => {
                const t = urlText.trim();
                if (!t) return;
                if (values.length >= max) { notify(`Maximum ${max} images allowed.`, 'info'); return; }
                onChange([...values, t]);
                setUrlText('');
              }}
              className="rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300"
            >Add URL</button>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={open}
        onClose={() => setOpen(false)}
        onSelect={(url) => { if (values.length < max) onChange([...values, url]); }}
      />
    </div>
  );
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  defaultCategory = 'general',
  multiMode = false,
  onMultiSelect
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (url: string) => void;
  defaultCategory?: string;
  multiMode?: boolean;
  onMultiSelect?: (urls: string[]) => void;
}) {
  const { notify } = useToast();
  const [tab, setTab] = useState<'upload' | 'site' | 'library'>('upload');
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [siteGroup, setSiteGroup] = useState('Hero');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(defaultCategory);
  const [uploading, setUploading] = useState(false);
  const [selectedMulti, setSelectedMulti] = useState<string[]>([]);

  useEffect(() => { setCategory(defaultCategory); }, [defaultCategory]);

  const loadLibrary = async () => {
    setLoadingItems(true);
    try {
      const d = await apiJson<{ items: LibraryItem[] }>('/api/admin/media');
      setItems(d.items || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load media library', 'error');
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    if (open) {
      setTab('site');
      setQ('');
      setSelectedMulti([]);
      void loadLibrary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleFiles(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    e.target.value = '';
    const uploaded: string[] = [];
    setUploading(true);
    try {
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) {
          notify(`"${file.name}" is larger than 8 MB and was skipped.`, 'error');
          continue;
        }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('category', category);
        fd.append('title', file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
        const res = await fetch('/api/admin/media', { method: 'POST', body: fd, credentials: 'same-origin' });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          notify(`${file.name}: ${data.error || 'Upload failed'}`, 'error');
        } else {
          uploaded.push(String(data.item.url));
          notify(`Uploaded ${file.name}`, 'success');
        }
      }
      if (uploaded.length) {
        if (multiMode && onMultiSelect) {
          onMultiSelect(uploaded);
          onClose();
        } else {
          onSelect(uploaded[0]);
        }
      }
      await loadLibrary();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }

  function choose(url: string) {
    if (multiMode) {
      setSelectedMulti((prev) => prev.includes(url) ? prev.filter((u) => u !== url) : prev.length < 20 ? [...prev, url] : prev);
    } else {
      onSelect(url);
      onClose();
    }
  }

  const group = SITE_IMAGE_GROUPS.find((g) => g.label.toLowerCase() === siteGroup.toLowerCase()) || SITE_IMAGE_GROUPS[0];
  const filteredSite = group.images.filter((u) => u.toLowerCase().includes(q.toLowerCase()));
  const filteredLib = items.filter((i) => !q || `${i.title} ${i.url}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <Modal open={open} onClose={onClose} title={multiMode ? 'Select Photos' : 'Photo Library & Upload'} subtitle="Upload JPG, PNG or WebP (max 8 MB — automatically optimised to fast WebP), or choose from 117 curated Kashmir photos already on the site." wide>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'upload', label: 'Upload New' },
            { id: 'site', label: 'Website Photos (117)' },
            { id: 'library', label: `Uploaded Library (${items.length})` }
          ].map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id as typeof tab)} className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${tab === t.id ? 'bg-[#0E3B2E] text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
              {t.label}
            </button>
          ))}
        </div>
        {tab !== 'upload' && (
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter photos…" className="field-input py-2 pl-8 text-xs" />
          </div>
        )}
      </div>

      {tab === 'upload' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs font-bold text-slate-600">Save category:</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="field-input w-auto text-xs">
              {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>

          <label className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed p-10 text-center transition ${uploading ? 'border-slate-300 bg-slate-100' : 'cursor-pointer border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'}`}>
            {uploading ? <Loader2 className="mb-3 h-10 w-10 animate-spin text-[#0E3B2E]" /> : <Upload className="mb-3 h-10 w-10 text-[#0E3B2E]" />}
            <span className="text-base font-bold text-[#0E3B2E]">{uploading ? 'Optimising and uploading…' : multiMode ? 'Click to upload one or more images' : 'Click to upload an image'}</span>
            <span className="mt-1.5 text-xs text-slate-500">JPG, JPEG, PNG or WebP only · Max 8 MB per file · Served instantly from <code className="font-mono">/api/media-file/</code> (stored in uploads/)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple={multiMode} onChange={handleFiles} disabled={uploading} className="sr-only" />
          </label>
        </div>
      )}

      {tab === 'site' && (
        <div>
          <div className="mb-4 flex flex-wrap gap-1.5">
            {SITE_IMAGE_GROUPS.map((g) => (
              <button key={g.label} type="button" onClick={() => setSiteGroup(g.label)} className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${g.label === group.label ? 'bg-gold text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
                {g.label} ({g.images.length})
              </button>
            ))}
          </div>
          <div className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
            {filteredSite.map((url) => {
              const sel = selectedMulti.includes(url);
              return (
                <button key={url} type="button" onClick={() => choose(url)} className={`group relative overflow-hidden rounded-xl text-left ring-2 transition ${sel ? 'ring-emerald-600 ring-offset-2' : 'ring-transparent hover:ring-gold'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt={url} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <p className="truncate bg-white px-2 py-1 text-[10px] text-slate-600">{url.split('/').pop()}</p>
                  {sel && <span className="absolute right-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">Selected</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'library' && (
        <div>
          {loadingItems ? <p className="py-10 text-center text-xs text-slate-500">Loading uploaded library…</p> : filteredLib.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">No photos found in the library yet. Switch to “Upload New” or “Website Photos”.</p>
          ) : (
            <div className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3 md:grid-cols-4">
              {filteredLib.map((it) => {
                const sel = selectedMulti.includes(it.url);
                return (
                  <button key={it.id} type="button" onClick={() => choose(it.url)} className={`overflow-hidden rounded-xl bg-white text-left ring-2 transition ${sel ? 'ring-emerald-600 ring-offset-2' : 'ring-slate-100 hover:ring-gold'}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.url} alt={it.alt || it.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                    <div className="p-2">
                      <p className="truncate text-xs font-semibold text-slate-800">{it.title}</p>
                      <p className="text-[10px] uppercase text-slate-400">{it.category}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {multiMode && (
        <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-4">
          <span className="text-xs font-semibold text-slate-600">{selectedMulti.length} photo(s) selected</span>
          <button
            type="button"
            disabled={!selectedMulti.length}
            onClick={() => { if (onMultiSelect) onMultiSelect(selectedMulti); onClose(); }}
            className="rounded-xl bg-[#0E3B2E] px-5 py-2.5 text-xs font-bold text-white disabled:opacity-40"
          >Add {selectedMulti.length} Selected</button>
        </div>
      )}
    </Modal>
  );
}
