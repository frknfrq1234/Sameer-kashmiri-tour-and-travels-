import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPackageBySlug, getEnabledPackages } from '@/lib/queries';
import { formatINR } from '@/lib/site-utils';
import { PackageDetailView } from './package-detail-view';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPackageBySlug(slug);
  if (!p) return { title: 'Package Unavailable', robots: { index: false } };
  return {
    title: `${p.name} (${p.nights} Nights / ${p.days} Days) — Starting ${formatINR(p.price)}`,
    description: p.shortDescription,
    alternates: { canonical: `/package/${p.slug}` },
    openGraph: {
      title: `${p.name} | ${p.nights}N/${p.days}D Kashmir Tour`,
      description: p.shortDescription,
      url: `/package/${p.slug}`,
      images: [{ url: p.image, width: 1200, height: 750 }]
    }
  };
}

export default async function PackageDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pkg = getPackageBySlug(slug);
  if (!pkg) notFound();

  const related = getEnabledPackages()
    .filter((p) => p.id !== pkg.id)
    .sort((a, b) => Number(b.category === pkg.category) - Number(a.category === pkg.category))
    .slice(0, 3);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: pkg.name,
    description: pkg.shortDescription,
    image: pkg.images.map((im) => (im.startsWith('http') ? im : `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels'}${im}`)),
    category: pkg.category,
    offers: {
      '@type': 'Offer',
      price: pkg.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels'}/package/${pkg.slug}`
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <PackageDetailView initialPkg={pkg} related={related} />
    </>
  );
}
