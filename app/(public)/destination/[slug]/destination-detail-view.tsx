'use client';

import Link from 'next/link';
import { Clock, Mountain, MapPin, CalendarDays, CheckCircle2, Sparkles, Route, Navigation } from 'lucide-react';
import type { TourPackage, Destination } from '@/lib/queries';
import { imgSrc } from '@/lib/site-utils';
import { ImageGallery } from '@/components/site/gallery';
import { DestinationCard, PackageCard } from '@/components/site/cards';
import { SectionHeading } from '@/components/site/section';
import { DestinationEnquireButtons } from '@/components/site/enquire-buttons';
import { useLiveDestination, useLivePackagesList } from '@/components/site/use-pages-live';

export function DestinationDetailView({ initialDest, initialPackages, otherDests }: { initialDest: Destination; initialPackages: TourPackage[]; otherDests: Destination[] }) {
  const liveDest = useLiveDestination(initialDest);
  const liveAllPkgs = useLivePackagesList(initialPackages);
  if (!liveDest) {
    return (
      <section className="bg-ivory py-28 text-center px-4">
        <h1 className="font-serif text-4xl font-bold text-white">Destination Unavailable</h1>
        <p className="mt-4 text-white/80">This destination guide is currently hidden.</p>
        <div className="mt-8"><Link href="/destinations" className="btn-primary">Explore Other Destinations</Link></div>
      </section>
    );
  }
  const dest = {
    ...initialDest,
    ...liveDest,
    image: liveDest.image || (liveDest.gallery && liveDest.gallery[0]) || initialDest.image,
    gallery: Array.isArray(liveDest.gallery) ? liveDest.gallery : (initialDest.gallery || []),
    attractions: Array.isArray(liveDest.attractions) ? liveDest.attractions : (initialDest.attractions || []),
    activities: Array.isArray(liveDest.activities) ? liveDest.activities : (initialDest.activities || [])
  };
  const dName = dest.name || '';
  const words = dName.toLowerCase().replace(' valley', '').split(/\s+/).filter((w) => w.length > 3);
  const matched = liveAllPkgs.filter((p) => {
    const hay = `${p.name} ${p.route} ${p.shortDescription} ${(p.itinerary || []).map((it) => (it.description || '') + ' ' + (it.stay || '')).join(' ')}`.toLowerCase();
    return words.some((w) => hay.includes(w));
  });
  const recommendedPkgs = [...matched, ...liveAllPkgs.filter((p) => !matched.some((m) => m.id === p.id) && p.featured)].slice(0, 3);

  return (
    <>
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
                      <div key={a} className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4">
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

                <div className="rounded-3xl bg-white p-5 text-xs leading-relaxed text-slate-600 shadow-card">
                  <div className="mb-1 flex items-center gap-1.5 font-bold text-brand"><Navigation className="h-4 w-4 text-gold" /> Local Travel Note</div>
                  Mountain travel times can vary with weather, road status and seasonal regulations. Our team confirms current access and local taxi/pony arrangements before you book.
                </div>
              </div>
            </aside>
          </div>

          {/* Packages visiting here */}
          {recommendedPkgs.length > 0 && (
            <div className="mt-24">
              <SectionHeading light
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
