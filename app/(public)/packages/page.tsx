import type { Metadata } from 'next';
import { getPublicSettings, getEnabledPackages } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { PackagesExplorer } from './packages-explorer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Kashmir Tour Packages — Family, Honeymoon, Luxury, Budget & Adventure Tours',
    description: `Explore curated Kashmir packages by ${s.siteName} across 8 categories: Family, Honeymoon, Luxury, Budget-friendly, Adventure, Group, Customized and Weekend getaways. View day-wise itineraries and book online.`,
    alternates: { canonical: '/packages' },
    openGraph: {
      title: `Kashmir Tour Packages | ${s.siteName}`,
      description: 'Family, honeymoon, luxury, budget, adventure, group, customized and weekend packages in Kashmir with day-wise itineraries.',
      url: '/packages',
      images: [{ url: '/images/banners/packages-banner.webp', width: 1200, height: 750 }]
    }
  };
}

export default async function PackagesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const initialCategory = typeof sp.category === 'string' ? sp.category : 'All';
  const pkgs = getEnabledPackages();

  return (
    <>
      <PageHero
        kicker="8 Signature Travel Styles"
        title="Kashmir Tour Packages Crafted Around You"
        subtitle="Choose from family holidays, dreamy honeymoons, 5★ luxury escapes, budget-friendly trips, adventure journeys, group tours, customized holidays and short weekend breaks."
        image="/images/banners/packages-banner.webp"
        breadcrumbs={[{ label: 'Packages' }]}
      />
      <PackagesExplorer initialPackages={pkgs} initialCategory={initialCategory} />
    </>
  );
}
