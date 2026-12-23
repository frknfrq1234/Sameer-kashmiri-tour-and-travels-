import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getEnabledDestinations, getEnabledPackages } from '@/lib/queries';
import { DestinationBySlugClient } from './destination-by-slug-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kashmir Destination Guide',
  description: 'Travel guide to Kashmir destinations — attractions, best time to visit, altitude and suggested trips.'
};

export default function DestinationViewPage() {
  const dests = getEnabledDestinations();
  const pkgs = getEnabledPackages();
  return (
    <Suspense fallback={<div className="bg-ivory py-32 text-center font-semibold text-white">Loading destination…</div>}>
      <DestinationBySlugClient initialDests={dests} initialPackages={pkgs} />
    </Suspense>
  );
}
