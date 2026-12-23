'use client';

import { IS_STATIC_SITE, imgSrc, formatDateReadable, blogDetailHref } from '@/lib/site-utils';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Clock, Calendar, ArrowRight, Newspaper } from 'lucide-react';
import type { BlogPost } from '@/lib/queries';
import { useLiveBlogPostsList } from '@/components/site/use-pages-live';

export function BlogExplorer({ initialPosts }: { initialPosts: BlogPost[] }) {
  const [apiPosts, setApiPosts] = useState(initialPosts);
  const posts = useLiveBlogPostsList(apiPosts);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');

  useEffect(() => setApiPosts(initialPosts), [initialPosts]);

  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let cancelled = false;
    fetch('/api/public/blog', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!cancelled && d?.posts) setApiPosts(d.posts); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const cats = useMemo(() => ['All', ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean)))], [posts]);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return posts.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (!t) return true;
      const tags = Array.isArray(p.tags) ? p.tags.join(' ') : '';
      return `${p.title} ${p.excerpt} ${p.category} ${tags} ${p.intro}`.toLowerCase().includes(t);
    });
  }, [posts, q, cat]);

  return (
    <section className="bg-ivory py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 rounded-3xl bg-white p-6 shadow-card">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {cats.map((c) => (
                <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-full px-4 py-2 text-xs font-bold transition ${cat === c ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-brand/10'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tips, valleys, food…" aria-label="Search articles" className="field-input pl-10" />
            </div>
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article key={`${p.id}-${p.slug}`} className="lux-card group flex flex-col transition hover:-translate-y-1 hover:shadow-luxury">
                <Link href={blogDetailHref(p.slug)} className="relative block aspect-[16/10] overflow-hidden bg-brand/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc(p.coverImage)} alt={p.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-brand">{p.category}</span>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-gold" /> {p.readMinutes} min read</span>
                    <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-gold" /> {formatDateReadable(p.publishedDate)}</span>
                  </div>
                  <h2 className="mt-3 font-serif text-2xl font-bold leading-snug text-brand transition group-hover:text-gold">
                    <Link href={blogDetailHref(p.slug)}>{p.title}</Link>
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">{p.excerpt}</p>
                  <Link href={blogDetailHref(p.slug)} className="mt-5 inline-flex items-center gap-1.5 pt-2 text-xs font-bold text-brand hover:text-gold">
                    Read Full Article <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-white py-16 text-center shadow-card">
            <Newspaper className="mx-auto mb-3 h-10 w-10 text-gold" />
            <p className="font-serif text-2xl font-bold text-brand">{posts.length === 0 ? 'Articles are on their way.' : 'No articles matched your search.'}</p>
            <button type="button" onClick={() => { setQ(''); setCat('All'); }} className="btn-primary mt-5">Show All Articles</button>
          </div>
        )}
      </div>
    </section>
  );
}
