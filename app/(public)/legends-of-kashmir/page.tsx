import type { Metadata } from 'next';
import { getPublicSettings, getEnabledPersonalities } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { LegendsExplorer } from './legends-explorer';

export const dynamic = 'force-dynamic';

const LEGENDS_TITLE = 'Legends of Kashmir';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: { absolute: LEGENDS_TITLE },
    description:
      'Discover genuine legends of Kashmir — Vasugupta, Abhinavagupta, Suyya, Sultan Zain-ul-Abidin, Bilhana, Kshemendra, Somadeva, Kalhana, Lal Ded and Habba Khatoon. Verified biographies, achievements and source links.',
    alternates: { canonical: '/legends-of-kashmir' },
    openGraph: {
      title: LEGENDS_TITLE,
      description: 'Verified biographies and contributions of Kashmir’s great minds — with honest notes on artistic AI portraits.',
      url: '/legends-of-kashmir',
      images: [{ url: '/images/banners/legends-banner.webp', width: 1200, height: 750 }]
    }
  };
}

export default function LegendsPage() {
  const s = getPublicSettings();
  const people = getEnabledPersonalities();

  return (
    <>
      <PageHero
        kicker="Heritage, Wisdom & Kashmir’s Soul"
        title={LEGENDS_TITLE}
        subtitle="Legends of Kashmir – Scientists, Scholars and Great Personalities. Meet the philosophers of consciousness, master river engineers, chroniclers, mystic singers and Sufi-age patrons of learning who shaped Kashmir’s intellectual and cultural identity over a thousand years."
        image="/images/banners/legends-banner.webp"
        breadcrumbs={[{ label: 'Legends of Kashmir' }]}
      />
      <LegendsExplorer initialPersonalities={people} />
    </>
  );
}
