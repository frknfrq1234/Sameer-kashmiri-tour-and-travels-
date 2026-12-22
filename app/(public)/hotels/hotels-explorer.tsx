'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import { useEffect, useMemo, useState } from 'react';
import { Search, RotateCcw, Building2 } from 'lucide-react';
import type { Hotel } from '@/lib/queries';
import { HotelCard } from '@/components/site/cards';
import { useLiveHotelsList } from '@/components/site/use-pages-live';

export function HotelsExplorer({ initialHotels }: { initialHotels: Hotel[] }) {
  const liveHotels = useLiveHotelsList(initialHotels);
  const [hotels, setHotels] = useState(liveHotels);
  const [loc, setLoc] = useState('All');
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');

  useEffect(() => setHotels(liveHotels), [liveHotels]);

  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch('/api/public/catalog', { cache: 'no-store' });
        if (!r.ok) return;
        const d = await r.json();
        if (!cancelled && d?.ok) setHotels(d.hotels);
      } catch {}
    };
    window.addEventListener('focus', load);
    return () => { cancelled = true; window.removeEventListener('focus', load); };
  }, []);

  const locs = useMemo(() => ['All', ...Array.from(new Set(hotels.map((h) => h.location))).sort()], [hotels]);
  const cats = useMemo(() => ['All', ...Array.from(new Set(hotels.map((h) => h.category)))], [hotels]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return hotels.filter((h) => {
      if (loc !== 'All' && h.location !== loc) return false;
      if (cat !== 'All' && h.category !== cat) return false;
      if (!term) return true;
      return `${h.name} ${h.location} ${h.category} ${h.facilities.join(' ')} ${h.description}`.toLowerCase().includes(term);
    });
  }, [hotels, loc, cat, q]);

  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-3xl bg-white p-6 shadow-card">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="hotel-loc" className="field-label">Location</label>
              <select id="hotel-loc" value={loc} onChange={(e) => setLoc(e.target.value)} className="field-input">
                {locs.map((l) => <option key={l} value={l}>{l === 'All' ? 'All Locations' : l}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="hotel-cat" className="field-label">Property Category</label>
              <select id="hotel-cat" value={cat} onChange={(e) => setCat(e.target.value)} className="field-input">
                {cats.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="hotel-q" className="field-label">Facilities or Keywords</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input id="hotel-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Heating, family, heritage…" className="field-input pl-10" />
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm text-slate-600">
            <span>Showing <strong className="text-brand">{filtered.length}</strong> accommodation listings</span>
            {(loc !== 'All' || cat !== 'All' || q) && (
              <button type="button" onClick={() => { setLoc('All'); setCat('All'); setQ(''); }} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-gold">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((h) => <HotelCard key={h.id} hotel={h} />)}
          </div>
        ) : (
          <div className="rounded-3xl bg-white py-16 text-center shadow-card">
            <Building2 className="mx-auto mb-3 h-10 w-10 text-gold" />
            <h2 className="font-serif text-2xl font-bold text-brand">No matching stays right now</h2>
            <p className="mt-2 text-sm text-slate-500">Reset your filters or let us hand-pick a hotel for you.</p>
            <button type="button" onClick={() => { setLoc('All'); setCat('All'); setQ(''); }} className="btn-primary mt-5">Reset Filters</button>
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-gold/25 bg-[#FBF8F0] p-5 text-xs leading-relaxed text-slate-600">
          <strong className="text-brand">How our hotel showcase works:</strong> These are representative sample accommodation categories curated to help you compare comfort level, style and indicative nightly tariffs. Hotel star ratings shown are category descriptors. Once you share your dates, we send a written quotation with exact confirmed hotel/houseboat names, room categories, recent photographs and meal plans — and nothing is charged until you approve.
        </div>
      </div>
    </section>
  );
}
