'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { Vehicle } from '@/lib/queries';
import { VehicleCard } from '@/components/site/cards';
import { VEHICLE_CORE_CATEGORIES } from '@/lib/permissions';
import { useLiveVehiclesList } from '@/components/site/use-pages-live';

export function TransportExplorer({ initialVehicles }: { initialVehicles: Vehicle[] }) {
  const liveVehicles = useLiveVehiclesList(initialVehicles);
  const [vehicles, setVehicles] = useState(liveVehicles);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');

  useEffect(() => setVehicles(liveVehicles), [liveVehicles]);

  const cats = useMemo(() => {
    const present = new Set(vehicles.map((v) => v.category));
    const fixed = ['All', ...VEHICLE_CORE_CATEGORIES, 'MPV'];
    const extras = Array.from(present).filter((c) => !fixed.includes(c));
    return [...fixed, ...extras];
  }, [vehicles]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (cat !== 'All' && v.category !== cat) return false;
      if (!term) return true;
      return `${v.name} ${v.category} ${v.description} ${v.features.join(' ')}`.toLowerCase().includes(term);
    });
  }, [vehicles, q, cat]);

  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-9 flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 shadow-card sm:flex-row sm:items-end sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={cat === c}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${cat === c ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-brand/10'}`}
              >
                {c === 'All' ? `All Vehicles (${vehicles.length})` : c}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search vehicle or feature…" aria-label="Search vehicles" className="field-input pl-9" />
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((v) => <VehicleCard key={v.id} vehicle={v} />)}
          </div>
        ) : (
          <div className="rounded-3xl bg-white py-16 text-center shadow-card">
            <p className="font-serif text-2xl font-bold text-brand">No vehicles match that filter right now.</p>
            <button type="button" onClick={() => { setQ(''); setCat('All'); }} className="btn-primary mt-5">Show All Vehicles</button>
          </div>
        )}
      </div>
    </section>
  );
}
