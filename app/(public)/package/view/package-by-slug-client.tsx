'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { TourPackage } from '@/lib/queries';
import { PackageDetailView } from '../[slug]/package-detail-view';
import { usePublicLiveData } from '@/components/site/use-pages-live';

export function PackageBySlugClient({ initialPackages }: { initialPackages: TourPackage[] }) {
  const params = useSearchParams();
  const slug = params.get('slug') || '';
  const live = usePublicLiveData();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const source = live && Array.isArray(live.packages) ? live.packages.filter((p) => p && p.enabled !== false) : initialPackages;
  const found = source.find((p) => p && (p.slug === slug || String(p.id) === slug)) as TourPackage | undefined;

  if (!found) {
    return (
      <section className="bg-ivory py-32 text-center px-4">
        <h1 className="font-serif text-4xl font-bold text-brand">{!mounted && slug ? 'Loading package…' : 'Package Not Found'}</h1>
        <p className="mx-auto mt-4 max-w-lg text-slate-600">This package may have been moved or is no longer active. Browse our latest Kashmir tour packages below.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/packages" className="btn-primary">Browse All Packages</Link>
          <Link href="/booking" className="btn-outline">Enquire on WhatsApp</Link>
        </div>
      </section>
    );
  }

  const fallbackItem = initialPackages.find((p) => Number(p.id) === Number(found.id) || p.slug === found.slug);
  const initialForView: TourPackage = fallbackItem ? { ...fallbackItem, ...found } : found;
  const related = source.filter((p) => p.slug !== found.slug).slice(0, 3) as TourPackage[];
  return <PackageDetailView initialPkg={initialForView} related={related} />;
}
