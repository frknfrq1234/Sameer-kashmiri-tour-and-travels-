'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { BlogPost } from '@/lib/queries';
import { BlogArticleView } from '@/components/site/blog-article-view';
import { usePublicLiveData, normalizeLiveBlogPost } from '@/components/site/use-pages-live';

export function BlogBySlugClient({ initialPosts }: { initialPosts: BlogPost[] }) {
  const params = useSearchParams();
  const slug = params.get('slug') || '';
  const live = usePublicLiveData();
  const [mounted, setMounted] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => setSettled(true), 6000);
    return () => clearTimeout(timer);
  }, []);

  const liveList = live && Array.isArray(live.blogPosts) ? live.blogPosts : null;
  const foundLive = liveList ? liveList.find((p) => p && (p.slug === slug || String(p.id) === slug)) : undefined;
  const foundBundled = (initialPosts || []).find((p) => p && (p.slug === slug || String(p.id) === slug));

  const relatedSource: Partial<BlogPost>[] = liveList
    ? liveList.filter((p) => p && p.enabled !== false && p.slug !== slug)
    : (initialPosts || []).filter((p) => p.slug !== slug);

  if (foundLive || foundBundled) {
    const base = normalizeLiveBlogPost({ ...(foundBundled || {}), ...(foundLive || {}), enabled: foundLive ? foundLive.enabled !== false : true } as Partial<BlogPost>, foundBundled);
    const related = relatedSource.map((o) => normalizeLiveBlogPost(o, undefined)).filter((o) => o.slug !== base.slug);
    return <BlogArticleView initialPost={base} related={related} />;
  }

  const stillLoading = !!slug && (!mounted || (!liveList && !settled));

  return (
    <section className="bg-ivory py-32 text-center px-4">
      <h1 className="font-serif text-4xl font-bold text-brand">{stillLoading ? 'Loading article…' : 'Article Not Found'}</h1>
      <p className="mx-auto mt-4 max-w-lg text-slate-600">
        {stillLoading
          ? 'Opening this Kashmir travel story…'
          : 'This article may have been moved or is no longer available. Explore our latest Kashmir travel stories and tips below.'}
      </p>
      {!stillLoading && (
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="btn-primary">Browse All Articles</Link>
          <Link href="/packages" className="btn-outline">Explore Tour Packages</Link>
        </div>
      )}
    </section>
  );
}
