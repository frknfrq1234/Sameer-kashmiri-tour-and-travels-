import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getEnabledBlogPosts } from '@/lib/queries';
import { BlogBySlugClient } from './blog-by-slug-client';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Kashmir Travel Story — Sameer Kashmiri Tour & Travels',
  description: 'Read practical Kashmir travel guides, itineraries, tips and local insights from Sameer Kashmiri Tour & Travels.'
};

export default function BlogViewPage() {
  const posts = getEnabledBlogPosts();
  return (
    <Suspense fallback={<div className="bg-ivory py-32 text-center text-brand font-semibold">Loading article…</div>}>
      <BlogBySlugClient initialPosts={posts} />
    </Suspense>
  );
}
