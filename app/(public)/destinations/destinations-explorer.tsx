'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import { useEffect, useMemo, useState } from 'react';
import { Search, X, MapPin, RotateCcw } from 'lucide-react';
import type { Destination, TourPackage, Vehicle, Hotel, Testimonial, Faq, Personality } from '@/lib/queries';
import { DestinationCard } from '@/components/site/cards';
import { useLiveCatalog } from '@/components/site/use-live-catalog';
import { useLiveDestinationsList } from '@/components/site/use-pages-live';

interface Props {
  initialDestinations: Destination[];
  initialPackages: TourPackage[];
  initialVehicles: Vehicle[];
  initialHotels: Hotel[];
  initialTestimonials: Testimonial[];
  initialFaqs: Faq[];
  initialPersonalities: Personality[];
  initialRegion?: string;
}

export function DestinationsExplorer(props: Props) {
  const live = useLiveCatalog({
    packages: props.initialPackages,
    destinations: props.initialDestinations,
    vehicles: props.initialVehicles,
    hotels: props.initialHotels,
    testimonials: props.initialTestimonials,
    faqs: props.initialFaqs,
    personalities: props.initialPersonalities
  });
  const destinations = useLiveDestinationsList(live.destinations);

  const [q, setQ] = useState('');
  const [region, setRegion] = useState(props.initialRegion || 'All');
  const [sort, setSort] = useState('curated');

  useEffect(() => {
    if (!IS_STATIC_SITE) return;
    const r = new URLSearchParams(window.location.search).get('region');
    if (r && ['Central Kashmir', 'North Kashmir', 'South Kashmir'].includes(r)) setRegion(r);
  }, []);

  const regions = useMemo(() => {
    const set = new Set(destinations.map((d) => d.region).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [destinations]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = destinations.filter((d) => {
      if (region !== 'All' && d.region !== region) return false;
      if (!term) return true;
      return [d.name, d.tagline, d.shortDescription, d.description, d.region, ...d.attractions, ...d.activities]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
    if (sort === 'az') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'best-time') return [...list].sort((a, b) => a.bestTime.localeCompare(b.bestTime));
    return list;
  }, [destinations, q, region, sort]);

  const reset = () => {
    setQ('');
    setRegion('All');
    setSort('curated');
  };

  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Search & Filters */}
        <div className="mb-10 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-card sm:p-7">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <label htmlFor="dest-search" className="field-label">Search Kashmir Destinations</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="dest-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Try Gulmarg, lakes, snow, offbeat meadows, waterfalls…"
                  className="field-input pl-11 pr-10 py-3"
                />
                {q && (
                  <button type="button" onClick={() => setQ('')} aria-label="Clear search" className="absolute right-3 top-3 text-slate-400 hover:text-brand">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-4">
              <span className="field-label">Filter by Region</span>
              <div className="flex flex-wrap gap-2">
                {regions.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRegion(r)}
                    aria-pressed={region === r}
                    className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${region === r ? 'bg-brand text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-brand/10'}`}
                  >
                    {r === 'All' ? 'All Regions' : r}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="dest-sort" className="field-label">Sort By</label>
              <select id="dest-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field-input">
                <option value="curated">Curated Order</option>
                <option value="az">Name: A to Z</option>
                <option value="best-time">Best Season</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <p>
              Showing <strong className="text-brand">{filtered.length}</strong> of <strong className="text-brand">{destinations.length}</strong> incredible destinations
            </p>
            {(q || region !== 'All' || sort !== 'curated') && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-gold">
                <RotateCcw className="h-3.5 w-3.5" /> Reset all filters
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((d) => <DestinationCard key={d.id} dest={d} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-emerald-900/10 bg-white py-20 text-center shadow-card">
            <MapPin className="mx-auto mb-3 h-10 w-10 text-gold" />
            <h2 className="font-serif text-3xl font-bold text-brand">No destinations matched “{q}”</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try searching for a broader valley, activity or region — or let us customise a special route just for you.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={reset} className="btn-primary">Show All Destinations</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
