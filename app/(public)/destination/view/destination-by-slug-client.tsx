'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { TourPackage, Destination } from '@/lib/queries';
import { DestinationDetailView } from '../[slug]/destination-detail-view';
import { usePublicLiveData } from '@/components/site/use-pages-live';

export function DestinationBySlugClient({ initialDests, initialPackages }: { initialDests: Destination[]; initialPackages: TourPackage[] }) {
  const params = useSearchParams();
  const slug = params.get('slug') || '';
  const live = usePublicLiveData();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const source = live && Array.isArray(live.destinations) ? live.destinations.filter((d) => d && d.enabled !== false) : initialDests;
  const found = source.find((d) => d && (d.slug === slug || String(d.id) === slug)) as Destination | undefined;

  if (!found) {
    return (
      <section className="bg-ivory py-32 text-center px-4">
        <h1 className="font-serif text-4xl font-bold text-brand">{!mounted && slug ? 'Loading destination…' : 'Destination Not Found'}</h1>
        <p className="mx-auto mt-4 max-w-lg text-slate-600">This destination guide is not available right now. Explore other beautiful valleys of Kashmir.</p>
        <div className="mt-8"><Link href="/destinations" className="btn-primary">All Destinations</Link></div>
      </section>
    );
  }

  const fallbackItem = initialDests.find((d) => Number(d.id) === Number(found.id) || d.slug === found.slug);
  const initialForView: Destination = fallbackItem ? { ...fallbackItem, ...found } : found;
  return <DestinationDetailView initialDest={initialForView} initialPackages={initialPackages} otherDests={initialDests.filter((d) => d.slug !== found.slug).slice(0, 4)} />;
}
