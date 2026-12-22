import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getEnabledPackages } from '@/lib/queries';
import { PackageBySlugClient } from './package-by-slug-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kashmir Tour Package Details',
  description: 'View Kashmir tour package itinerary, inclusions, hotels, transport and starting prices from Sameer Kashmiri Tour & Travels.'
};

export default function PackageViewPage() {
  const packages = getEnabledPackages();
  return (
    <Suspense fallback={<div className="bg-ivory py-32 text-center text-brand font-semibold">Loading package details…</div>}>
      <PackageBySlugClient initialPackages={packages} />
    </Suspense>
  );
}
