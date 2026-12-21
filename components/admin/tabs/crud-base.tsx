'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Plus, Search, ExternalLink, Pencil, Trash2, Eye } from 'lucide-react';
import { apiJson } from '../api';
import { ConfirmModal, Spinner, Toggle, useToast } from '../ui';

export function CrudTabFrame<T extends { id: number; enabled?: boolean }>({
  title,
  subtitle,
  addLabel,
  api,
  items,
  setItems,
  canWrite,
  canDelete,
  canCreate = canWrite,
  onEdit,
  searchText,
  filterLabel = 'All Categories',
  filterOptions = [],
  filterOf,
  renderItem,
  refreshToken = 0
}: {
  title: string;
  subtitle: string;
  addLabel: string;
  api: string;
  items: T[];
  setItems: React.Dispatch<React.SetStateAction<T[]>>;
  canWrite: boolean;
  canDelete: boolean;
  canCreate?: boolean;
  onEdit: (item: T | null) => void;
  searchText: (item: T) => string;
  filterLabel?: string;
  filterOptions?: string[];
  filterOf?: (item: T) => string;
  renderItem: (item: T, helpers: { edit: () => void; requestDelete: () => void; toggleEnabled: (next: boolean) => void }) => ReactNode;
  refreshToken?: number;
}) {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState('');
  const [enabledFilter, setEnabledFilter] = useState<'all' | 'enabled' | 'hidden'>('all');
  const [toDelete, setToDelete] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const d = await apiJson<{ items: T[] }>(`/api/admin/${api}`);
      setItems(d.items || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load items.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  useEffect(() => { void load(); }, [load, refreshToken]);

  async function toggleEnabled(item: T, next: boolean) {
    try {
      await apiJson(`/api/admin/${api}/${item.id}`, 'PATCH', { enabled: next });
      setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, enabled: next } : it)));
      notify(next ? 'Item enabled — now live on the website!' : 'Item hidden from the public website.', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not update visibility.', 'error');
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await apiJson(`/api/admin/${api}/${toDelete.id}`, 'DELETE');
      setItems((prev) => prev.filter((it) => it.id !== toDelete.id));
      notify('Deleted successfully.', 'success');
      setToDelete(null);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((it) => {
      if (enabledFilter === 'enabled' && it.enabled === false) return false;
      if (enabledFilter === 'hidden' && it.enabled !== false) return false;
      if (filter && filterOf && filterOf(it) !== filter) return false;
      if (term && !searchText(it).toLowerCase().includes(term)) return false;
      return true;
    });
  }, [items, q, filter, enabledFilter, filterOf, searchText]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">{title}</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
        {canCreate && (
          <button type="button" onClick={() => onEdit(null)} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-bold text-white shadow hover:bg-[#0b2c22]">
            <Plus className="h-4 w-4 text-[#C99A3B]" /> {addLabel}
          </button>
        )}
      </div>

      <div className="mb-6 space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}…`} aria-label={`Search ${title}`} className="field-input py-2.5 pl-9 text-sm" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
              {([['all', 'All'], ['enabled', 'Live'], ['hidden', 'Hidden']] as const).map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => setEnabledFilter(id)} className={`rounded-lg px-3 py-1.5 transition ${enabledFilter === id ? 'bg-white text-[#0E3B2E] shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{lbl}</button>
              ))}
            </div>
            {filterOf && (
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label={filterLabel} className="field-input w-auto py-2 text-xs">
                <option value="">{filterLabel}</option>
                {filterOptions.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            )}
            <span className="ml-auto text-xs font-medium text-slate-500 sm:ml-2">Showing {filtered.length} of {items.length}</span>
          </div>
        </div>
      </div>

      {loading ? <Spinner label={`Loading ${title.toLowerCase()}…`} /> : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <button type="button" onClick={() => void load()} className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white">Try Again</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="font-serif text-2xl font-bold text-[#0E3B2E]">Nothing to show here yet.</p>
          <p className="mt-2 text-xs text-slate-500">{q || filter ? 'Try clearing your search or filters.' : 'Click the button above to add your first entry.'}</p>
          {(q || filter) && <button type="button" onClick={() => { setQ(''); setFilter(''); setEnabledFilter('all'); }} className="mt-4 rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200">Reset Filters</button>}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div key={item.id}>
              {renderItem(item, {
                edit: () => onEdit(item),
                requestDelete: () => setToDelete(item),
                toggleEnabled: (next) => toggleEnabled(item, next)
              })}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        onCancel={() => setToDelete(null)}
        onConfirm={() => void confirmDelete()}
        busy={deleting}
        message="Are you sure you want to permanently delete this item? This removes it from the live website immediately."
      />
    </div>
  );
}

export function ItemRowCard({
  image,
  title,
  subtitle,
  badge,
  enabled,
  canWrite,
  onToggleEnabled,
  onEdit,
  onDelete,
  viewLiveHref,
  meta
}: {
  image?: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  enabled?: boolean;
  canWrite: boolean;
  onToggleEnabled?: (next: boolean) => void;
  onEdit: () => void;
  onDelete?: () => void;
  viewLiveHref?: string;
  meta?: string;
}) {
  return (
    <div className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center ${enabled === false ? 'border-slate-200 opacity-80' : 'border-slate-200'}`}>
      {image && (
        <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-28">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover" />
        </div>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-slate-900">{title}</h3>
          {badge && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200">{badge}</span>}
          {enabled !== undefined && (
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
              {enabled ? 'LIVE' : 'HIDDEN'}
            </span>
          )}
        </div>
        {subtitle && <p className="mt-1 line-clamp-2 text-xs text-slate-500">{subtitle}</p>}
        {meta && <p className="mt-1 text-[11px] font-medium text-slate-400">{meta}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
        {enabled !== undefined && onToggleEnabled && canWrite && (
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Toggle small checked={enabled} onChange={onToggleEnabled} label={`Toggle visibility for ${title}`} />
          </div>
        )}
        {viewLiveHref && (
          <a href={viewLiveHref} target="_blank" rel="noopener noreferrer" title="View on public website" className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">
            <ExternalLink className="h-3.5 w-3.5" /> View
          </a>
        )}
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-[#0E3B2E] hover:bg-emerald-100">
          {canWrite ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />} {canWrite ? 'Edit' : 'View'}
        </button>
        {onDelete && (
          <button type="button" onClick={onDelete} title="Delete" aria-label={`Delete ${title}`} className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
