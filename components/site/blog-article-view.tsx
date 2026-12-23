'use client';

import Link from 'next/link';
import { Clock, Calendar, CheckCircle2, ChevronDown, Sparkles, Lightbulb } from 'lucide-react';
import type { BlogPost } from '@/lib/queries';
import { blogDetailHref, formatDateReadable, imgSrc } from '@/lib/site-utils';
import { AboutCtaButtons } from '@/components/site/about-cta';
import { useLiveBlogPost } from '@/components/site/use-pages-live';

export function BlogArticleView({ initialPost, related }: { initialPost: BlogPost | null; related?: BlogPost[] }) {
  const livePost = useLiveBlogPost(initialPost);
  const othersSource = Array.isArray(related) ? related : [];

  if (!initialPost || !livePost || livePost.enabled === false) {
    return (
      <section className="bg-ivory py-28 text-center px-4">
        <h1 className="font-serif text-4xl font-bold text-white">This Article Is Currently Unavailable</h1>
        <p className="mx-auto mt-4 max-w-lg text-white/80">This travel guide has been temporarily paused by our team. You can read our other Kashmir stories and travel tips below.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/blog" className="btn-primary">Browse All Articles</Link>
          <Link href="/booking" className="btn-outline">Plan a Trip With Us</Link>
        </div>
      </section>
    );
  }

  const post = livePost;
  const sections = Array.isArray(post.sections) ? post.sections : [];
  const tips = Array.isArray(post.tips) ? post.tips : [];
  const faqs = Array.isArray(post.faqs) ? post.faqs : [];
  const tags = Array.isArray(post.tags) ? post.tags : [];
  const others = othersSource.filter((o) => o && o.enabled !== false && o.slug !== post.slug).slice(0, 3);

  return (
    <>
      <section className="relative flex min-h-[380px] items-end overflow-hidden bg-brand-deep text-white sm:min-h-[440px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(post.coverImage)} alt={post.title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061b14]/96 via-[#08241b]/78 to-black/30" />
        <div className="relative mx-auto w-full max-w-5xl px-4 pb-12 pt-24 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 text-xs text-white/75">
            <Link href="/" className="hover:text-gold">Home</Link> <span className="text-gold">/</span>
            <Link href="/blog" className="hover:text-gold">Travel Stories &amp; Tips</Link> <span className="text-gold">/</span>
            <span className="text-gold line-clamp-1">{post.category}</span>
          </nav>
          <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">{post.category}</span>
          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-5xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-gold" /> {post.readMinutes} min read</span>
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 text-gold" /> {formatDateReadable(post.publishedDate)}</span>
            <span>By {post.author}</span>
          </div>
        </div>
      </section>

      <article className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl bg-white p-7 shadow-card sm:p-12">
            {post.intro && <p className="font-serif text-xl leading-relaxed text-brand sm:text-2xl">{post.intro}</p>}

            <div className="mt-10 space-y-12">
              {sections.map((sec, idx) => (
                <section key={idx}>
                  {sec.heading && <h2 className="font-serif text-3xl font-bold text-brand">{sec.heading}</h2>}
                  {(sec.paragraphs || []).map((para, i) => (
                    <p key={i} className="mt-4 text-[15px] leading-[1.9] text-slate-700">{para}</p>
                  ))}
                  {sec.image && (
                    <figure className="mt-6">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgSrc(sec.image)} alt={sec.imageAlt || sec.heading || post.title} loading="lazy" className="w-full rounded-2xl object-cover shadow-card" />
                      {sec.imageAlt && <figcaption className="mt-2 text-xs text-slate-500">{sec.imageAlt}</figcaption>}
                    </figure>
                  )}
                </section>
              ))}
            </div>

            {tips.length > 0 && (
              <aside className="mt-12 rounded-3xl bg-emerald-50/70 p-6 ring-1 ring-emerald-900/10 sm:p-8">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-brand"><Lightbulb className="h-6 w-6 text-gold" /> Insider Tips From Our Local Team</h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                  {tips.map((t, i) => (
                    <li key={i} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> <span>{t}</span></li>
                  ))}
                </ul>
              </aside>
            )}

            {faqs.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-3xl font-bold text-brand">Quick Questions Answered</h2>
                <div className="mt-5 space-y-4">
                  {faqs.map((f, i) => (
                    <details key={i} className="group rounded-2xl border border-emerald-900/10 bg-slate-50 p-5">
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-800">
                        <span>{f.q}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-gold transition group-open:rotate-180" />
                      </summary>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-400"><Sparkles className="h-3.5 w-3.5 text-gold" /> Topics:</span>
                {tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{tag}</span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-10 rounded-3xl bg-brand p-8 text-center text-white shadow-luxury lattice-dark">
            <h2 className="font-serif text-3xl font-bold">Ready to Turn These Tips Into Your Own Trip?</h2>
            <p className="mt-2 text-sm text-white/80">We will plan every detail around your dates, comfort and budget.</p>
            <AboutCtaButtons />
          </div>

          {others.length > 0 && (
            <div className="mt-14">
              <h2 className="mb-6 font-serif text-3xl font-bold text-white">Continue Reading</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {others.map((o) => (
                  <Link key={`${o.id}-${o.slug}`} href={blogDetailHref(o.slug)} className="group overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-luxury">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imgSrc(o.coverImage)} alt={o.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                    <div className="p-4 font-serif text-lg font-bold leading-snug text-brand group-hover:text-gold">{o.title}</div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </>
  );
}
