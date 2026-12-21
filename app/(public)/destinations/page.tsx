import type { Metadata } from 'next';
import {
  getPublicSettings, getEnabledDestinations, getEnabledPackages,
  getEnabledVehicles, getEnabledHotels, getEnabledTestimonials, getEnabledFaqs, getEnabledPersonalities
} from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { DestinationsExplorer } from './destinations-explorer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Kashmir Destinations — Explore 16 Iconic & Offbeat Valleys, Lakes and Meadows',
    description: `Discover 16 Kashmir destinations — Srinagar, Gulmarg, Pahalgam, Sonamarg, Doodhpathri, Yusmarg, Gurez, Bangus, Kokernag, Verinag, Aharbal, Mughal Gardens, Dal Lake, Wular, Betaab and Aru. Curated by ${s.siteName}.`,
    alternates: { canonical: '/destinations' },
    openGraph: {
      title: '16 Kashmir Destinations | ' + s.siteName,
      description: 'Explore Gulmarg’s snow meadows, Pahalgam’s pine valleys, Gurez’s peaks, Mughal gardens and serene lakes of Kashmir.',
      url: '/destinations',
      images: [{ url: '/images/banners/destinations-banner.webp', width: 1200, height: 750 }]
    }
  };
}

export default async function DestinationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const regionParam = typeof sp.region === 'string' ? sp.region : undefined;
  const initialRegion = regionParam && ['Central Kashmir', 'North Kashmir', 'South Kashmir'].includes(regionParam) ? regionParam : 'All';

  return (
    <>
      <PageHero
        kicker="16 Handpicked Destinations"
        title="Explore the Valleys, Lakes & Meadows of Kashmir"
        subtitle="From snowy Gulmarg slopes and Dal Lake’s shikaras to secret meadows of Bangus, Doodhpathri and Gurez — filter by region, season or activity and find your next escape."
        image="/images/banners/destinations-banner.webp"
        breadcrumbs={[{ label: 'Destinations' }]}
      />
      <DestinationsExplorer
        initialDestinations={getEnabledDestinations()}
        initialPackages={getEnabledPackages()}
        initialVehicles={getEnabledVehicles()}
        initialHotels={getEnabledHotels()}
        initialTestimonials={getEnabledTestimonials()}
        initialFaqs={getEnabledFaqs()}
        initialPersonalities={getEnabledPersonalities()}
        initialRegion={initialRegion}
      />
    </>
  );
}
