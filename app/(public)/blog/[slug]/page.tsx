import type { Metadata } from 'next';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, Calendar, CheckCircle2, ChevronDown, Sparkles, Lightbulb } from 'lucide-react';
import { getBlogPostBySlug, getEnabledBlogPosts } from '@/lib/queries';
import { formatDateReadable } from '@/lib/site-utils';
import { AboutCtaButtons } from '@/components/site/about-cta';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getBlogPostBySlug(slug);
  if (!p) return { title: 'Article Not Found', robots: { index: false } };
  return {
    title: p.title,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      title: p.title,
      description: p.excerpt,
      url: `/blog/${p.slug}`,
      type: 'article',
      publishedTime: p.publishedDate,
      images: [{ url: p.coverImage, width: 1200, height: 750 }]
    }
  };
}

export default async function BlogArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const others = getEnabledBlogPosts().filter((p) => p.id !== post.id).slice(0, 3);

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
            <p className="font-serif text-xl leading-relaxed text-brand sm:text-2xl">{post.intro}</p>

            <div className="mt-10 space-y-12">
              {post.sections.map((sec, idx) => (
                <section key={idx}>
                  <h2 className="font-serif text-3xl font-bold text-brand">{sec.heading}</h2>
                  {sec.paragraphs.map((para, i) => (
                    <p key={i} className="mt-4 text-[15px] leading-[1.9] text-slate-700">{para}</p>
                  ))}
                  {sec.image && (
                    <figure className="mt-6">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgSrc(sec.image)} alt={sec.imageAlt || sec.heading} loading="lazy" className="w-full rounded-2xl object-cover shadow-card" />
                      {sec.imageAlt && <figcaption className="mt-2 text-xs text-slate-500">{sec.imageAlt}</figcaption>}
                    </figure>
                  )}
                </section>
              ))}
            </div>

            {post.tips.length > 0 && (
              <aside className="mt-12 rounded-3xl bg-emerald-50/70 p-6 ring-1 ring-emerald-900/10 sm:p-8">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-brand"><Lightbulb className="h-6 w-6 text-gold" /> Insider Tips From Our Local Team</h2>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                  {post.tips.map((t, i) => (
                    <li key={i} className="flex items-start gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> <span>{t}</span></li>
                  ))}
                </ul>
              </aside>
            )}

            {post.faqs.length > 0 && (
              <section className="mt-12">
                <h2 className="font-serif text-3xl font-bold text-brand">Quick Questions Answered</h2>
                <div className="mt-5 space-y-4">
                  {post.faqs.map((f, i) => (
                    <details key={i} className="group rounded-2xl border border-emerald-900/10 bg-ivory p-5">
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

            {post.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-6">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-bold text-slate-400"><Sparkles className="h-3.5 w-3.5 text-gold" /> Topics:</span>
                {post.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-slate-600">{tag}</span>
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
              <h2 className="mb-6 font-serif text-3xl font-bold text-brand">Continue Reading</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                {others.map((o) => (
                  <Link key={o.id} href={`/blog/${o.slug}`} className="group overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-luxury">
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
