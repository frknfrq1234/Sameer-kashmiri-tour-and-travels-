import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/queries';
import { AboutLiveBody } from '@/components/site/about-live-body';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: `About ${s.siteName} — Your Kashmir Hosts`,
    description: `${s.siteName} is a Kashmir-based travel company. Learn our mission, vision, local expertise and commitment to your holiday. ${s.tagline}`,
    alternates: { canonical: '/about' },
    openGraph: {
      title: `About ${s.siteName}`,
      description: s.tagline,
      url: '/about',
      images: [{ url: '/images/about/chalet-balcony.webp', width: 1200, height: 840 }]
    }
  };
}

export default function AboutPage() {
  return <AboutLiveBody />;
}
