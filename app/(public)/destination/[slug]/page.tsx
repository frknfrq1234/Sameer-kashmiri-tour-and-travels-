import type { Metadata } from 'next';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Clock, Mountain, MapPin, CalendarDays, CheckCircle2, Sparkles, Route, ArrowRight, Navigation } from 'lucide-react';
import { getDestinationBySlug, getEnabledDestinations, getEnabledPackages } from '@/lib/queries';
import { ImageGallery } from '@/components/site/gallery';
import { DestinationCard, PackageCard } from '@/components/site/cards';
import { SectionHeading } from '@/components/site/section';
import { DestinationEnquireButtons } from '@/components/site/enquire-buttons';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDestinationBySlug(slug);
  if (!d) return { title: 'Destination Not Found', robots: { index: false } };
  return {
    title: `${d.name} Kashmir Travel Guide — Attractions, Best Time & Activities`,
    description: d.shortDescription,
    alternates: { canonical: `/destination/${d.slug}` },
    openGraph: {
      title: `${d.name}, Kashmir — ${d.tagline}`,
      description: d.shortDescription,
      url: `/destination/${d.slug}`,
      images: [{ url: d.image, width: 1200, height: 750 }]
    }
  };
}

function keywordsFor(dest: { name: string; slug: string }): string[] {
  const base = dest.name.toLowerCase().replace(' valley', '').replace('gardens', 'garden');
  const extra: Record<string, string[]> = {
    srinagar: ['srinagar', 'dal lake', 'mughal'],
    gulmarg: ['gulmarg', 'gondola', 'snow'],
    pahalgam: ['pahalgam', 'lidder', 'betaab', 'aru'],
    sonamarg: ['sonamarg', 'meadows of gold', 'thajiwas'],
    doodhpathri: ['doodhpathri', 'doodh'],
    yusmarg: ['yusmarg'],
    'gurez-valley': ['gurez', 'habba khatoon', 'dawar'],
    'bangus-valley': ['bangus'],
    kokernag: ['kokernag'],
    verinag: ['verinag'],
    aharbal: ['aharbal', 'waterfall'],
    'mughal-gardens': ['mughal', 'nishat', 'shalimar'],
    'dal-lake': ['dal lake', 'shikara', 'houseboat'],
    'wular-lake': ['wular'],
    'betaab-valley': ['betaab', 'pahalgam'],
    'aru-valley': ['aru', 'pahalgam']
  };
  return Array.from(new Set([base, ...(extra[dest.slug] || [])]));
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dest = getDestinationBySlug(slug);
  if (!dest) notFound();

  const allPkgs = getEnabledPackages();
  const keys = keywordsFor(dest);
  const matched = allPkgs.filter((p) => {
    const hay = `${p.name} ${p.route} ${p.shortDescription} ${p.itinerary.map((i) => i.description + ' ' + (i.stay || '')).join(' ')}`.toLowerCase();
    return keys.some((k) => hay.includes(k));
  });
  const recommendedPkgs = [...matched, ...allPkgs.filter((p) => !matched.some((m) => m.id === p.id) && p.featured)].slice(0, 3);

  const allDests = getEnabledDestinations();
  const otherDests = allDests.filter((d) => d.id !== dest.id && (d.region === dest.region || d.featured)).slice(0, 4);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: `${dest.name}, Kashmir`,
    description: dest.shortDescription,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com'}/destination/${dest.slug}`,
    image: dest.gallery.map((g) => (g.startsWith('http') ? g : `${process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com'}${g}`)),
    touristType: ['Family', 'Honeymoon', 'Nature', 'Adventure']
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      {/* Detail header banner */}
      <section className="relative flex min-h-[380px] items-end overflow-hidden bg-brand-deep text-white sm:min-h-[440px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(dest.image)} alt={`${dest.name} Kashmir`} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061b14]/95 via-[#08241b]/65 to-black/20" />
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs text-white/75">
            <Link href="/" className="hover:text-gold">Home</Link>
            <span className="text-gold">/</span>
            <Link href="/destinations" className="hover:text-gold">Destinations</Link>
            <span className="text-gold">/</span>
            <span className="text-gold">{dest.name}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white">{dest.region}</span>
            {dest.altitude && <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">Altitude ~ {dest.altitude}</span>}
          </div>
          <h1 className="mt-4 font-serif text-5xl font-bold leading-none sm:text-6xl lg:text-7xl">{dest.name}</h1>
          <p className="mt-4 font-serif text-2xl italic text-gold sm:text-3xl">{dest.tagline}</p>
        </div>
      </section>

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-12 lg:col-span-8">
              <ImageGallery images={[dest.image, ...dest.gallery.filter((g) => g !== dest.image)]} title={dest.name} />

              <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card sm:p-9">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">About {dest.name}</p>
                <h2 className="mt-2 font-serif text-3xl font-bold text-brand sm:text-4xl">{dest.tagline}</h2>
                <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-slate-700">
                  {dest.description.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
                </div>
              </div>

              {dest.attractions.length > 0 && (
                <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card sm:p-9">
                  <h2 className="font-serif text-3xl font-bold text-brand">Top Attractions in {dest.name}</h2>
                  <p className="mt-2 text-sm text-slate-500">Handpicked highlights you should include in your visit.</p>
                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {dest.attractions.map((a) => (
                      <div key={a} className="flex items-start gap-3 rounded-2xl bg-ivory p-4">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                        <span className="text-sm font-semibold text-slate-800">{a}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dest.activities.length > 0 && (
                <div className="rounded-3xl bg-brand p-6 text-white shadow-luxury sm:p-9 lattice-dark">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold"><Sparkles className="h-4 w-4" /> Things to Do</div>
                  <h2 className="mt-2 font-serif text-3xl font-bold">Unforgettable Activities in {dest.name}</h2>
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {dest.activities.map((act) => (
                      <span key={act} className="rounded-full border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur sm:text-sm">
                        {act}
                      </span>
                    ))}
                  </div>
                  {dest.gallery.length > 0 && (
                    <div className="mt-7 grid grid-cols-3 gap-3">
                      {dest.gallery.slice(0, 3).map((img, i) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={img} src={imgSrc(img)} alt={`${dest.name} scenery ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sticky sidebar with practical details and real CTAs */}
            <aside className="lg:col-span-4">
              <div className="sticky top-28 space-y-5">
                <div className="rounded-3xl border border-gold/25 bg-white p-6 shadow-luxury sm:p-7">
                  <h2 className="font-serif text-2xl font-bold text-brand">Quick Travel Facts</h2>
                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <div><dt className="text-xs font-semibold text-slate-400">Best Time to Visit</dt><dd className="mt-0.5 font-semibold text-slate-800">{dest.bestTime || 'March – October'}</dd></div>
                    </div>
                    <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <div><dt className="text-xs font-semibold text-slate-400">Suggested Duration</dt><dd className="mt-0.5 font-semibold text-slate-800">{dest.duration || '1–2 days'}</dd></div>
                    </div>
                    <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                      <Route className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <div><dt className="text-xs font-semibold text-slate-400">Distance / Access</dt><dd className="mt-0.5 font-semibold text-slate-800">{dest.distanceInfo || 'Accessible by road'}</dd></div>
                    </div>
                    {dest.altitude && (
                      <div className="flex items-start gap-3 border-b border-slate-100 pb-3">
                        <Mountain className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        <div><dt className="text-xs font-semibold text-slate-400">Approx. Altitude</dt><dd className="mt-0.5 font-semibold text-slate-800">{dest.altitude}</dd></div>
                      </div>
                    )}
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                      <div><dt className="text-xs font-semibold text-slate-400">Region</dt><dd className="mt-0.5 font-semibold text-slate-800">{dest.region}, Kashmir</dd></div>
                    </div>
                  </dl>

                  <DestinationEnquireButtons
                    destinationName={dest.name}
                    bookingHref={`/booking?destination=${encodeURIComponent(dest.name)}&special=${encodeURIComponent(`Custom trip to ${dest.name}`)}`}
                    waMessage={`Assalam-o-Alaikum! I want to enquire about visiting ${dest.name} in Kashmir. Please suggest an itinerary, stay and estimated cost.`}
                  />
                </div>

                <div className="rounded-3xl bg-brand/5 p-5 text-xs leading-relaxed text-slate-600">
                  <div className="mb-1 flex items-center gap-1.5 font-bold text-brand"><Navigation className="h-4 w-4 text-gold" /> Local Travel Note</div>
                  Mountain travel times can vary with weather, road status and seasonal regulations. Our team confirms current access and local taxi/pony arrangements before you book.
                </div>
              </div>
            </aside>
          </div>

          {/* Packages visiting here */}
          {recommendedPkgs.length > 0 && (
            <div className="mt-24">
              <SectionHeading
                kicker="Plan Your Visit"
                title={`Tour Packages Featuring ${dest.name}`}
                description="Curated packages with hotels, private transport and thoughtfully planned days. Every package can be customised around your travel dates."
                align="left"
              />
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {recommendedPkgs.map((p) => <PackageCard key={p.id} pkg={p} />)}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Other destinations */}
      {otherDests.length > 0 && (
        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading kicker="Keep Exploring" title="More Beautiful Places Nearby" align="left" action={{ href: '/destinations', label: 'All Destinations' }} />
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {otherDests.map((d) => <DestinationCard key={d.id} dest={d} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
