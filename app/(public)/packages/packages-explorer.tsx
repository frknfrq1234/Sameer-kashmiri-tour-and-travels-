'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, RotateCcw, Compass, X, Sparkles } from 'lucide-react';
import type { TourPackage } from '@/lib/queries';
import { PACKAGE_CATEGORIES } from '@/lib/permissions';
import { PackageCard } from '@/components/site/cards';
import { useLivePackagesList } from '@/components/site/use-pages-live';

const SHORT_MAP: Record<string, string> = {
  family: 'Kashmir family packages',
  honeymoon: 'Honeymoon packages',
  luxury: 'Luxury Kashmir tours',
  budget: 'Budget-friendly tours',
  'budget-friendly': 'Budget-friendly tours',
  adventure: 'Adventure tours',
  group: 'Group tours',
  customized: 'Customized tours',
  customizedtours: 'Customized tours',
  weekend: 'Weekend packages'
};

export function PackagesExplorer({ initialPackages, initialCategory = 'All' }: { initialPackages: TourPackage[]; initialCategory?: string }) {
  const normaliseCat = (raw: string) => {
    if (!raw) return 'All';
    if ((PACKAGE_CATEGORIES as readonly string[]).includes(raw)) return raw;
    const low = raw.toLowerCase();
    if (SHORT_MAP[low]) return SHORT_MAP[low];
    const found = (PACKAGE_CATEGORIES as readonly string[]).find(
      (c) => c.toLowerCase() === low || c.toLowerCase().includes(low)
    );
    return found || 'All';
  };

  const liveInitialPackages = useLivePackagesList(initialPackages);
  const [packages, setPackages] = useState(liveInitialPackages);
  const [q, setQ] = useState('');
  const [category, setCategory] = useState(() => normaliseCat(initialCategory));
  const [budget, setBudget] = useState('all');
  const [duration, setDuration] = useState('all');
  const [sort, setSort] = useState('recommended');

  useEffect(() => {
    setPackages(liveInitialPackages);
  }, [liveInitialPackages]);

  useEffect(() => {
    setCategory(normaliseCat(initialCategory));
  }, [initialCategory]);

  useEffect(() => {
    if (!IS_STATIC_SITE) return;
    const params = new URLSearchParams(window.location.search);
    const c = params.get('category');
    if (c) setCategory(normaliseCat(c));
  }, []);

  // Live check so disabled packages vanish immediately without manual reload
  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let cancelled = false;
    let last = 0;
    const load = async () => {
      const now = Date.now();
      if (now - last < 3500) return;
      last = now;
      try {
        const r = await fetch('/api/public/catalog', { cache: 'no-store' });
        if (!r.ok) return;
        const d = await r.json();
        if (!cancelled && d?.ok) setPackages(d.packages);
      } catch {}
    };
    load();
    window.addEventListener('focus', load);
    return () => { cancelled = true; window.removeEventListener('focus', load); };
  }, []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = packages.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (budget === 'under25' && p.price >= 25000) return false;
      if (budget === '25to50' && (p.price < 25000 || p.price > 50000)) return false;
      if (budget === 'over50' && p.price <= 50000) return false;
      if (duration === 'short' && p.nights > 3) return false;
      if (duration === 'mid' && (p.nights < 4 || p.nights > 5)) return false;
      if (duration === 'long' && p.nights < 6) return false;
      if (!term) return true;
      return [p.name, p.category, p.route, p.shortDescription, p.description, p.hotelCategory, ...p.activities]
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'days-desc') return [...list].sort((a, b) => b.days - a.days);
    return list;
  }, [packages, q, category, budget, duration, sort]);

  const reset = () => {
    setQ('');
    setCategory('All');
    setBudget('all');
    setDuration('all');
    setSort('recommended');
  };

  const countForCat = (cat: string) => (cat === 'All' ? packages.length : packages.filter((p) => p.category === cat).length);

  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Category tabs */}
        <div className="mb-8 flex gap-2.5 overflow-x-auto pb-3 hide-scrollbar" role="tablist" aria-label="Package categories">
          <button
            type="button"
            role="tab"
            aria-selected={category === 'All'}
            onClick={() => setCategory('All')}
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${category === 'All' ? 'bg-brand text-white shadow' : 'bg-white text-slate-700 shadow-sm ring-1 ring-emerald-900/10 hover:bg-brand/5'}`}
          >
            All Packages <span className={`ml-1.5 rounded-full px-2 py-0.5 text-[10px] ${category === 'All' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>{countForCat('All')}</span>
          </button>
          {PACKAGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${category === cat ? 'bg-brand text-white shadow' : 'bg-white text-slate-700 shadow-sm ring-1 ring-emerald-900/10 hover:bg-brand/5'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Filter bar */}
        <div className="mb-10 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-card sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label htmlFor="pkg-search" className="field-label">Search Packages</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  id="pkg-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Honeymoon, Gurez, houseboat, snow…"
                  className="field-input pl-10 pr-9"
                />
                {q && (
                  <button type="button" onClick={() => setQ('')} aria-label="Clear package search" className="absolute right-3 top-3 text-slate-400 hover:text-brand">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="pkg-budget" className="field-label">Budget (Per Person)</label>
              <select id="pkg-budget" value={budget} onChange={(e) => setBudget(e.target.value)} className="field-input">
                <option value="all">All Budgets</option>
                <option value="under25">Under ₹25,000</option>
                <option value="25to50">₹25,000 – ₹50,000</option>
                <option value="over50">Luxury (Above ₹50,000)</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label htmlFor="pkg-duration" className="field-label">Duration</label>
              <select id="pkg-duration" value={duration} onChange={(e) => setDuration(e.target.value)} className="field-input">
                <option value="all">Any Duration</option>
                <option value="short">Weekend &amp; Short (Up to 3 Nights)</option>
                <option value="mid">Classic Holiday (4–5 Nights)</option>
                <option value="long">Long Explorer (6+ Nights)</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label htmlFor="pkg-sort" className="field-label">Sort</label>
              <select id="pkg-sort" value={sort} onChange={(e) => setSort(e.target.value)} className="field-input">
                <option value="recommended">Recommended</option>
                <option value="price-asc">Price: Low → High</option>
                <option value="price-desc">Price: High → Low</option>
                <option value="days-desc">Longest Trip</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
            <p>
              <strong className="text-brand">{filtered.length}</strong> package{filtered.length === 1 ? '' : 's'} available
              {category !== 'All' && <> in <strong className="text-brand">{category}</strong></>}
            </p>
            {(q || category !== 'All' || budget !== 'all' || duration !== 'all') && (
              <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-gold">
                <RotateCcw className="h-3.5 w-3.5" /> Clear all filters
              </button>
            )}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
        ) : (
          <div className="rounded-3xl bg-white px-6 py-16 text-center shadow-card">
            <Compass className="mx-auto mb-3 h-10 w-10 text-gold" />
            <h2 className="font-serif text-3xl font-bold text-brand">Let’s Craft That Exact Trip For You</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-slate-600">
              We currently show {packages.length} curated packages on the website and we customise every single one! Adjust your filters or send us a custom enquiry.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={reset} className="btn-outline">Reset Filters</button>
              <Link href="/booking?package=Customized%20Kashmir%20Tour" className="btn-gold"><Sparkles className="h-4 w-4" /> Request Custom Package</Link>
            </div>
          </div>
        )}

        {/* Helpful note */}
        <div className="mt-14 rounded-3xl bg-white p-6 text-xs leading-relaxed text-slate-600 shadow-card sm:p-8 sm:text-sm">
          <strong className="text-brand">How pricing works:</strong> Displayed package prices are honest starting rates per person on twin-sharing basis during standard travel dates. Peak season (May–June holidays, winter snowfall peak weeks and festive dates), specific hotel names and extra nights adjust the final cost. Submit a free booking enquiry with your exact dates and we will send an itemised written quotation — never any pressure to pay.
        </div>
      </div>
    </section>
  );
}
