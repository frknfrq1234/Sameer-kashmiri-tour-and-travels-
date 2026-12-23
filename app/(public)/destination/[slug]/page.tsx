import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDestinationBySlug, getEnabledDestinations, getEnabledPackages } from '@/lib/queries';
import { DestinationDetailView } from './destination-detail-view';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDestinationBySlug(slug);
  if (!d) return { title: 'Destination Not Found', robots: { index: false } };
  return {
    title: `${d.name} Kashmir Travel Guide — Attractions, Best Time & Activities`,
    description: d.shortDescription,
    alternates: { canonical: `/destination/${d.slug}` },
    openGraph: {
      title: `${d.name}, Kashmir — ${d.tagline}`,
      description: d.shortDescription,
      url: `/destination/${d.slug}`,
      images: [{ url: d.image, width: 1200, height: 750 }]
    }
  };
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) notFound();

  const allPkgs = getEnabledPackages();
  const allDests = getEnabledDestinations();
  const otherDests = allDests.filter((d) => d.id !== dest.id && (d.region === dest.region || d.featured)).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: `${dest.name}, Kashmir`,
    description: dest.shortDescription,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels'}/destination/${dest.slug}`,
    image: dest.gallery.map((g) => (g.startsWith('http') ? g : `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels'}${g}`)),
    touristType: ['Family', 'Honeymoon', 'Nature', 'Adventure']
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <DestinationDetailView initialDest={dest} initialPackages={allPkgs} otherDests={otherDests} />
    </>
  );
}
