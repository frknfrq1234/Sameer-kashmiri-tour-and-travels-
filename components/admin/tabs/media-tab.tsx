'use client';

import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Upload, Trash2, Copy, Search, Loader2, Image as ImageIcon, Pencil } from 'lucide-react';
import { SITE_IMAGE_GROUPS } from '@/lib/site-presets';
import { apiJson } from '../api';
import { ConfirmModal, Field, Modal, Spinner, useToast } from '../ui';

interface MediaRow {
  id: number;
  title: string;
  url: string;
  category: string;
  alt: string;
  mime: string;
  size: number;
  source: string;
  createdAt: string;
}

const CAT_LABELS: Record<string, string> = {
  general: 'General', hero: 'Hero Banners', destination: 'Destinations', package: 'Packages', hotel: 'Hotels', vehicle: 'Vehicles'
};

export function MediaTab({ canDeletePhotos }: { canDeletePhotos: boolean }) {
  const { notify } = useToast();
  const [items, setItems] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'library' | 'site'>('library');
  const [cat, setCat] = useState('all');
  const [siteGroup, setSiteGroup] = useState(0);
  const [q, setQ] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadCat, setUploadCat] = useState('general');
  const [editing, setEditing] = useState<MediaRow | null>(null);
  const [confirmDel, setConfirmDel] = useState<{ item: MediaRow; mode: 'delete' | 'library' } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ items: MediaRow[] }>('/api/admin/media');
      setItems(d.items || []);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load media library', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  async function handleUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    setUploading(true);
    let okCount = 0;
    try {
      for (const file of files) {
        if (file.size > 8 * 1024 * 1024) {
          notify(`${file.name} exceeds 8 MB and was skipped.`, 'error');
          continue;
        }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('category', uploadCat);
        const res = await fetch('/api/admin/media', { method: 'POST', body: fd, credentials: 'same-origin' });
        const d = await res.json();
        if (!res.ok || !d.ok) notify(`${file.name}: ${d.error || 'Upload failed'}`, 'error');
        else okCount++;
      }
      if (okCount) notify(`Uploaded and optimised ${okCount} photo(s).`, 'success');
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  }

  async function doDelete() {
    if (!confirmDel) return;
    setDeleting(true);
    try {
      await apiJson(`/api/admin/media/${confirmDel.item.id}?mode=${confirmDel.mode}`, 'DELETE');
      notify(confirmDel.mode === 'library' ? 'Removed from library only (file kept for existing pages).' : 'Deleted photo.', 'success');
      setConfirmDel(null);
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not delete.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  async function addSiteImageToLibrary(url: string) {
    try {
      await apiJson('/api/admin/media', 'POST', {
        url,
        title: url.split('/').pop()?.replace(/\.webp$/, '').replace(/-/g, ' ') || 'Site Photo',
        alt: url.split('/').pop()?.replace(/\.webp$/, '').replace(/-/g, ' ') || 'Kashmir',
        category: url.includes('/hero/') ? 'hero' : url.includes('/destinations/') ? 'destination' : url.includes('/packages/') ? 'package' : url.includes('/hotels/') ? 'hotel' : url.includes('/vehicles/') ? 'vehicle' : 'general'
      });
      notify('Photo added to Media Library.', 'success');
      await load();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not add.', 'error');
    }
  }

  const filteredLib = items.filter((it) => {
    if (cat !== 'all' && it.category !== cat) return false;
    if (q && !`${it.title} ${it.alt} ${it.url}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const activeGroup = SITE_IMAGE_GROUPS[siteGroup] || SITE_IMAGE_GROUPS[0];

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Media Library</h1>
          <p className="mt-1 text-sm text-slate-600">Upload new photos or browse curated Kashmir photos bundled with the site. Uploads are stored in <code className="font-mono">uploads/</code> and served at <code className="font-mono">/api/media-file/</code> immediately.</p>
        </div>
      </div>

      {/* Upload box */}
      <div className="mb-7 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Upload New Photos</h2>
            <p className="text-xs text-slate-500">Allowed: JPG, PNG, WebP · Maximum 8 MB · Automatically resized &amp; converted to high-quality WebP.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select value={uploadCat} onChange={(e) => setUploadCat(e.target.value)} aria-label="Category for uploads" className="field-input w-auto py-2 text-xs">
              {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0a2c22] ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-[#C99A3B]" />}
              {uploading ? 'Uploading…' : 'Choose Files to Upload'}
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleUpload} disabled={uploading} className="sr-only" />
            </label>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setView('library')} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${view === 'library' ? 'bg-[#0E3B2E] text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>Media Library ({items.length})</button>
          <button type="button" onClick={() => setView('site')} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${view === 'site' ? 'bg-[#0E3B2E] text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>Curated Website Photos (117)</button>
        </div>
        {view === 'library' && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or alt…" className="field-input py-2 pl-8 text-xs" />
          </div>
        )}
      </div>

      {view === 'library' ? (
        <>
          <div className="mb-5 flex flex-wrap gap-1.5">
            {['all', ...Object.keys(CAT_LABELS)].map((c) => (
              <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-[11px] font-bold ${cat === c ? 'bg-[#C99A3B] text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
                {c === 'all' ? 'All Categories' : CAT_LABELS[c]}
              </button>
            ))}
          </div>

          {loading ? <Spinner label="Loading media library…" /> : filteredLib.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <ImageIcon className="mx-auto mb-3 h-10 w-10 text-slate-300" />
              <p className="font-bold text-slate-700">No media items in this view yet.</p>
              <p className="mt-1 text-xs text-slate-500">Upload photos above or browse Curated Website Photos to add them here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredLib.map((it) => (
                <div key={it.id} className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80 transition hover:shadow-md">
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.url} alt={it.alt || it.title} loading="lazy" className="h-full w-full object-cover" />
                    <span className="absolute left-2 top-2 rounded-md bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-700">{it.source === 'url' ? 'LINK' : 'UPLOAD'}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <p className="truncate text-xs font-bold text-slate-900" title={it.title}>{it.title}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{CAT_LABELS[it.category] || it.category}{it.size ? ` · ${Math.round(it.size / 1024)} KB` : ''}</p>
                    <div className="mt-auto flex items-center justify-between gap-1 pt-3">
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(it.url).then(() => notify('Image URL copied!', 'success')).catch(() => {}); }} className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200" title="Copy image URL" aria-label="Copy image URL"><Copy className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => setEditing(it)} className="rounded-lg bg-emerald-50 p-1.5 text-[#0E3B2E] hover:bg-emerald-100" title="Edit details" aria-label={`Edit ${it.title}`}><Pencil className="h-3.5 w-3.5" /></button>
                      {canDeletePhotos && (
                        <button
                          type="button"
                          onClick={() => setConfirmDel({ item: it, mode: it.source === 'upload' ? 'delete' : 'library' })}
                          className="rounded-lg bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                          title="Delete"
                          aria-label={`Delete ${it.title}`}
                        ><Trash2 className="h-3.5 w-3.5" /></button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div>
          <div className="mb-5 flex flex-wrap gap-2">
            {SITE_IMAGE_GROUPS.map((g, i) => (
              <button key={g.label} type="button" onClick={() => setSiteGroup(i)} className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${i === siteGroup ? 'bg-[#C99A3B] text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}>
                {g.label} ({g.images.length})
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {activeGroup.images.map((url) => (
              <div key={url} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={url.split('/').pop()} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                <div className="p-3">
                  <p className="truncate text-[11px] font-semibold text-slate-700">{url.split('/').pop()}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <button type="button" onClick={() => addSiteImageToLibrary(url)} className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-[#0E3B2E] hover:bg-emerald-100">+ Library</button>
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(url).then(() => notify('Image URL copied!', 'success')).catch(() => {}); }} className="rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">Copy URL</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <EditMediaModal item={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); void load(); }} />

      <ConfirmModal
        open={Boolean(confirmDel)}
        onCancel={() => setConfirmDel(null)}
        onConfirm={() => void doDelete()}
        busy={deleting}
        title={confirmDel?.mode === 'library' ? 'Remove from Media Library?' : 'Delete photo permanently?'}
        message={
          confirmDel?.mode === 'library'
            ? 'This only removes the entry from your Media Library list. Any website pages using this photo will keep displaying it.'
            : 'This deletes the database entry AND the uploaded file (only for files uploaded by you, never curated website photos).'
        }
        confirmLabel={confirmDel?.mode === 'library' ? 'Remove from Library Only' : 'Delete Photo'}
        extra={
          confirmDel && confirmDel.mode === 'delete' ? (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs">
              <span className="text-slate-600">Prefer keeping the image file live on pages?</span>
              <button type="button" onClick={() => setConfirmDel({ ...confirmDel, mode: 'library' })} className="font-bold text-[#0E3B2E] hover:underline">Remove from Library Only</button>
            </div>
          ) : confirmDel ? (
            <div className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              {canDeletePhotos && confirmDel.item.source === 'upload' && (
                <button type="button" onClick={() => setConfirmDel({ ...confirmDel, mode: 'delete' })} className="font-bold text-amber-800 underline">
                  Switch to full delete (also deletes uploaded file if unused)
                </button>
              )}
            </div>
          ) : null
        }
      />
    </div>
  );
}

function EditMediaModal({ item, onClose, onSaved }: { item: MediaRow | null; onClose: () => void; onSaved: () => void }) {
  const { notify } = useToast();
  const [title, setTitle] = useState('');
  const [alt, setAlt] = useState('');
  const [category, setCategory] = useState('general');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) { setTitle(item.title); setAlt(item.alt); setCategory(item.category); }
  }, [item]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!item) return;
    setSaving(true);
    try {
      await apiJson(`/api/admin/media/${item.id}`, 'PATCH', { title, alt, category });
      notify('Photo details updated.', 'success');
      onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={Boolean(item)} onClose={onClose} title="Edit Photo Details">
      {item && (
        <form onSubmit={save} className="space-y-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.url} alt={alt} className="mx-auto max-h-56 rounded-xl object-contain" />
          <Field label="Title"><input value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" /></Field>
          <Field label="Alt Text (helps SEO & screen readers)"><input value={alt} onChange={(e) => setAlt(e.target.value)} className="field-input" /></Field>
          <Field label="Category">
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="field-input">
              {Object.entries(CAT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#0E3B2E] px-5 py-2 text-xs font-bold text-white disabled:opacity-60">Save</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
