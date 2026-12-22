import type { Metadata } from 'next';
import { getPublicSettings, getEnabledBlogPosts } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { BlogExplorer } from './blog-explorer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Kashmir Travel Stories & Practical Tips — Insider Guides',
    description: `Read authentic Kashmir travel stories, itineraries, Gondola tips, taxi union rules, food guides and offbeat valley secrets from ${s.siteName}.`,
    alternates: { canonical: '/blog' },
    openGraph: {
      title: `Kashmir Travel Stories & Tips | ${s.siteName}`,
      description: 'Practical local insights and stories from Kashmir.',
      url: '/blog',
      images: [{ url: '/images/hero/pahalgam-valley.webp', width: 1200, height: 750 }]
    }
  };
}

export default function BlogPage() {
  return (
    <>
      <PageHero
        kicker="Travel Stories & Practical Tips"
        title="Field Notes From Kashmir"
        subtitle="In-depth local guides and stories on seasons, routes, Gondola planning, food, culture and offbeat valleys — written by our local team to make your trip smoother."
        image="/images/hero/dal-sunset.webp"
        breadcrumbs={[{ label: 'Travel Stories & Tips' }]}
      />
      <BlogExplorer initialPosts={getEnabledBlogPosts()} />
    </>
  );
}
