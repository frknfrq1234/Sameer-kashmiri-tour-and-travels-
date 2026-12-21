import type { Metadata } from 'next';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, X, Star, Clock, MapPin, Car, Utensils, BedDouble, ShieldCheck, Sparkles, CalendarDays } from 'lucide-react';
import { getPackageBySlug, getEnabledPackages } from '@/lib/queries';
import { formatINR } from '@/lib/site-utils';
import { ImageGallery } from '@/components/site/gallery';
import { PackageCard } from '@/components/site/cards';
import { SectionHeading } from '@/components/site/section';
import { PackageEnquireButtons } from '@/components/site/enquire-buttons';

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
    image: pkg.images.map((im) => (im.startsWith('http') ? im : `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com'}${im}`)),
    category: pkg.category,
    offers: {
      '@type': 'Offer',
      price: pkg.price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com'}/package/${pkg.slug}`
    }
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className="relative flex min-h-[380px] items-end overflow-hidden bg-brand-deep text-white sm:min-h-[440px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(pkg.image)} alt={pkg.name} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061b14]/95 via-[#08241b]/70 to-black/25" />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-white/75">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="text-gold">/</span>
            <Link href="/packages" className="hover:text-gold">Tour Packages</Link>
            <span className="text-gold">/</span>
            <Link href={`/packages?category=${encodeURIComponent(pkg.category)}`} className="hover:text-gold">{pkg.category}</Link>
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-gold px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-white">{pkg.category}</span>
            {pkg.badge && <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{pkg.badge}</span>}
          </div>
          <h1 className="mt-4 max-w-4xl font-serif text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">{pkg.name}</h1>
          {pkg.route && (
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm font-medium text-white/85 sm:text-base">
              <MapPin className="h-4 w-4 text-gold" /> {pkg.route}
            </p>
          )}
        </div>
      </section>

      {/* Sticky quick facts bar */}
      <div className="sticky top-[76px] z-20 border-b border-emerald-900/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5 overflow-x-auto text-xs font-semibold text-slate-700 hide-scrollbar">
            <span className="shrink-0 inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-gold" /> {pkg.nights}N / {pkg.days}D</span>
            <span className="shrink-0 inline-flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5 text-gold" /> {pkg.hotelCategory}</span>
            <span className="hidden shrink-0 items-center gap-1.5 sm:inline-flex"><Star className="h-3.5 w-3.5 fill-gold text-gold" /> {pkg.rating.toFixed(1)} Rated</span>
            <Link href="#itinerary" className="hidden shrink-0 font-bold text-brand hover:text-gold md:inline">Day-wise Plan</Link>
            <Link href="#inclusions" className="hidden shrink-0 font-bold text-brand hover:text-gold md:inline">Inclusions</Link>
          </div>
          <Link href={`/booking?packageId=${pkg.id}&package=${encodeURIComponent(pkg.name)}`} className="shrink-0 rounded-full bg-gold px-4 py-2 text-xs font-bold text-white shadow hover:brightness-105 sm:px-5">
            Book Now · {formatINR(pkg.price)}
          </Link>
        </div>
      </div>

      <section className="bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-10 lg:col-span-8">
              <ImageGallery images={pkg.images} title={pkg.name} />

              {/* Overview */}
              <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card sm:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Tour Highlights &amp; Overview</p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-brand sm:text-4xl">A Journey Through Kashmir’s Finest Moments</h2>
                <p className="mt-4 text-base font-medium leading-relaxed text-slate-700">{pkg.shortDescription}</p>
                <div className="mt-4 space-y-4 text-[15px] leading-[1.85] text-slate-600">
                  {pkg.description.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
                </div>
                {pkg.activities.length > 0 && (
                  <div className="mt-6 flex flex-wrap gap-2">
                    {pkg.activities.map((act) => (
                      <span key={act} className="rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-brand">{act}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Day-wise itinerary */}
              <div id="itinerary" className="scroll-mt-36 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card sm:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">Day-by-Day Experience</p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-brand sm:text-4xl">Detailed {pkg.days}-Day Itinerary ({pkg.nights} Nights)</h2>
                <div className="relative mt-8 space-y-8 before:absolute before:bottom-4 before:left-[23px] before:top-4 before:w-0.5 before:bg-gold/30">
                  {pkg.itinerary.map((d, idx) => (
                    <div key={idx} className="relative pl-14">
                      <div className="absolute left-0 top-0 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-sm font-bold text-white shadow">
                        D{d.day || idx + 1}
                      </div>
                      <h3 className="font-serif text-2xl font-bold text-brand">Day {d.day || idx + 1}: {d.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">{d.description}</p>
                      {(d.meals || d.stay) && (
                        <div className="mt-3 flex flex-wrap gap-2 text-xs">
                          {d.meals && <span className="inline-flex items-center gap-1.5 rounded-lg bg-gold-soft px-3 py-1.5 font-semibold text-[#7a5818]"><Utensils className="h-3.5 w-3.5" /> {d.meals}</span>}
                          {d.stay && <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-brand"><BedDouble className="h-3.5 w-3.5" /> Overnight: {d.stay}</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Hotel, Transport, Meals */}
              <div id="stay" className="scroll-mt-36 grid grid-cols-1 gap-5 md:grid-cols-3">
                <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-gold"><BedDouble className="h-5 w-5" /></div>
                  <h3 className="font-serif text-xl font-bold text-brand">Hotels &amp; Stays</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold">{pkg.hotelCategory}</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{pkg.hotelInfo}</p>
                </div>
                <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-gold"><Car className="h-5 w-5" /></div>
                  <h3 className="font-serif text-xl font-bold text-brand">Transport</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold">Private &amp; Local Vehicles</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{pkg.transportDetails}</p>
                </div>
                <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-gold"><Utensils className="h-5 w-5" /></div>
                  <h3 className="font-serif text-xl font-bold text-brand">Meals Plan</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold">Kashmiri &amp; Multi-cuisine</p>
                  <p className="mt-3 text-xs leading-relaxed text-slate-600">{pkg.meals}</p>
                </div>
              </div>

              {/* Inclusions / Exclusions */}
              <div id="inclusions" className="scroll-mt-36 grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-emerald-600/20 bg-emerald-50/40 p-6 sm:p-7">
                  <h3 className="font-serif text-2xl font-bold text-brand">What’s Included</h3>
                  <ul className="mt-4 space-y-3 text-sm text-slate-700">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span>{inc}</span></li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-3xl border border-amber-500/20 bg-amber-50/30 p-6 sm:p-7">
                  <h3 className="font-serif text-2xl font-bold text-[#7a5818]">What’s Not Included</h3>
                  <ul className="mt-4 space-y-3 text-sm text-slate-700">
                    {pkg.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2.5"><X className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" /><span>{exc}</span></li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Terms */}
              <div id="terms" className="scroll-mt-36 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card sm:p-9">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold"><ShieldCheck className="h-4 w-4" /> Transparent Terms</div>
                <h2 className="mt-2 font-serif text-2xl font-bold text-brand sm:text-3xl">Package Terms &amp; Important Information</h2>
                <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {pkg.terms.split(/\n\n+/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
                </div>
                <Link href="/terms-and-conditions" className="mt-5 inline-block text-xs font-bold text-brand hover:underline">Read general Terms &amp; Conditions →</Link>
              </div>
            </div>

            {/* Price sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-44 rounded-3xl border border-gold/30 bg-white p-6 shadow-luxury sm:p-7">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1.5 text-brand"><Clock className="h-4 w-4 text-gold" /> {pkg.nights}N / {pkg.days}D</span>
                  <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-gold text-gold" /> {pkg.rating.toFixed(1)}/5</span>
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">Starting price (twin sharing)</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-serif text-5xl font-bold text-brand">{formatINR(pkg.price)}</span>
                  {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                    <span className="text-base font-semibold text-slate-400 line-through">{formatINR(pkg.originalPrice)}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">per person · inclusive of selected category hotels &amp; transfers as listed</p>

                <PackageEnquireButtons packageName={pkg.name} packageId={pkg.id} priceLabel={formatINR(pkg.price)} />

                <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-600">
                  <p className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-gold" /> Free date customisation — flexible arrival</p>
                  <p className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-gold" /> Verified {pkg.hotelCategory} partner stays</p>
                  <p className="flex items-center gap-2"><Car className="h-3.5 w-3.5 text-gold" /> Airport pickup &amp; drop coordination</p>
                  <p className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5 text-gold" /> Your details never shared publicly</p>
                </div>
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <div className="mt-24">
              <SectionHeading kicker="You May Also Love" title="Similar Kashmir Packages" align="left" action={{ href: '/packages', label: 'View All Packages' }} />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => <PackageCard key={p.id} pkg={p} />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
