'use client';

import Link from 'next/link';
import { Award, MapPin, ShieldCheck, BadgeCheck, Snowflake, Heart, Sparkles, Compass, Mail } from 'lucide-react';
import { YoutubeIcon, InstagramIcon } from '@/components/social-icons';
import type { TourPackage, Destination, Testimonial, Faq } from '@/lib/queries';
import { imgSrc, replaceBrandInText, safeWebUrl } from '@/lib/site-utils';
import { DestinationCard, PackageCard } from '@/components/site/cards';
import { SectionHeading } from '@/components/site/section';
import { TestimonialsSection } from '@/components/site/testimonials';
import { FaqAccordion } from '@/components/site/faq-accordion';
import { useSiteSettings } from '@/components/site/settings-provider';
import { useLivePackagesList, useLiveDestinationsList, useLiveTestimonialsList, useLiveFaqsList } from '@/components/site/use-pages-live';

export function HomeLiveTestimonials({ initialTestimonials }: { initialTestimonials: Testimonial[] }) {
  const testimonials = useLiveTestimonialsList(initialTestimonials);
  if (!testimonials.length) return null;
  return (
    <section className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Words From Our Guests"
          title="Memories Made in Paradise"
          description="Stories from families, couples and travellers who explored Kashmir with our local team."
          action={{ href: '/about', label: 'Our Commitment to You' }}
        />
        <TestimonialsSection testimonials={testimonials} />
      </div>
    </section>
  );
}

export function HomeLiveFaqs({ initialFaqs }: { initialFaqs: Faq[] }) {
  const faqs = useLiveFaqsList(initialFaqs);
  if (!faqs.length) return null;
  return (
    <section className="lattice-bg bg-ivory py-20 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          kicker="Frequently Asked Questions"
          title="Good to Know Before You Pack"
          description="Clear, honest answers about seasons, Gondola tickets, local taxis, food and how our bookings work."
        />
        <FaqAccordion faqs={faqs} limit={8} />
        <div className="mt-8 text-center">
          <Link href="/contact" className="text-sm font-bold text-brand hover:text-gold hover:underline">Still have a question? Talk to our Kashmir team →</Link>
        </div>
      </div>
    </section>
  );
}

export function HomeLiveDestinations({ initialDests }: { initialDests: Destination[] }) {
  const liveDests = useLiveDestinationsList(initialDests);
  const featuredDests = liveDests.filter((d) => d.featured).slice(0, 8);
  const destsToShow = featuredDests.length >= 4 ? featuredDests : liveDests.slice(0, 8);
  const allDests = liveDests;

  return (
    <>
      {/* Popular Destinations */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Popular Destinations"
            title="Paradise, One Valley at a Time"
            description="From iconic alpine resorts and serene lakes to far-flung valleys of North and South Kashmir — explore with local insights on weather, routes and best seasons."
            action={{ href: '/destinations', label: `Explore All ${liveDests.length} Destinations` }}
          />
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {destsToShow.map((d) => <DestinationCard key={d.id} dest={d} />)}
          </div>
        </div>
      </section>

    </>
  );
}

export function HomeLivePackages({ initialPackages }: { initialPackages: TourPackage[] }) {
  const livePackages = useLivePackagesList(initialPackages);
  const featuredPkgs = livePackages.filter((p) => p.featured).slice(0, 6);
  const packagesToShow = featuredPkgs.length >= 3 ? featuredPkgs : livePackages.slice(0, 6);
  const allPackages = livePackages;

  return (
    <>
      {/* Featured Packages */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Featured Tour Packages"
            title="Our Most Loved Kashmir Itineraries"
            description="Handcrafted itineraries with clear day-wise plans, handpicked stays, private transport and honest inclusions. Prices are starting twin-sharing rates."
            action={{ href: '/packages', label: `Browse All ${livePackages.length} Packages` }}
          />
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {packagesToShow.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
        </div>
      </section>

    </>
  );
}

export function HomeLiveWhyChooseUs() {
  const { settings: s } = useSiteSettings();
  const trustList = Array.isArray(s.aboutTrust) ? s.aboutTrust : [];
  const introParagraphs = replaceBrandInText(String(s.introText || ''), s.siteName).split('\n\n').filter(Boolean);
  return (
    <>
      {/* Why Choose Us + Stats (Admin editable via settings) */}
      <section className="lattice-bg bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#9A7123]">
                <Award className="h-4 w-4 text-gold" /> Why Choose Us
              </div>
              <h2 className="font-serif text-3xl font-bold leading-tight text-brand sm:text-5xl">{s.introHeading}</h2>
              <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                {introParagraphs.map((p: string, i: number) => <p key={i}>{p}</p>)}
              </div>
              <div className="mt-8">
                <Link href="/about" className="btn-primary">More About Our Story</Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {trustList.map((item, i) => {
                const sep = item.indexOf('—');
                const title = sep > 0 ? item.slice(0, sep).trim() : `Promise ${i + 1}`;
                const body = sep > 0 ? item.slice(sep + 1).trim() : item;
                return (
                  <div key={item.slice(0, 20) + i} className={`rounded-3xl border border-emerald-900/10 p-6 shadow-card ${i % 2 === 1 ? 'bg-ivory' : 'bg-white'}`}>
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-gold">
                      {i % 5 === 0 ? <MapPin className="h-5 w-5" /> : i % 5 === 1 ? <ShieldCheck className="h-5 w-5" /> : i % 5 === 2 ? <BadgeCheck className="h-5 w-5" /> : i % 5 === 3 ? <Snowflake className="h-5 w-5" /> : <Heart className="h-5 w-5" />}
                    </div>
                    <h3 className="font-serif text-xl font-bold text-brand">{title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">{body}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats strip */}
          <div className="mt-16 grid grid-cols-2 gap-4 rounded-[2rem] bg-brand p-8 text-white shadow-luxury sm:p-10 lg:grid-cols-4">
            {[
              { label: 'Happy Travellers Hosted', value: s.statsTravellers },
              { label: 'Traveller Rating', value: s.statsRating },
              { label: 'Years of Local Expertise', value: s.statsExperience },
              { label: 'On-Trip Assistance', value: s.statsSupport }
            ].map((st) => (
              <div key={st.label} className="text-center">
                <div className="font-serif text-3xl font-bold text-gold sm:text-5xl">{st.value}</div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/80 sm:text-sm">{st.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </>
  );
}

export function HomeLiveOffer() {
  const { settings: s } = useSiteSettings();
  if (!s.offerTitle) return null;
  return (
        <section className="bg-ivory py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-[2.5rem] border border-gold/30 bg-white shadow-luxury">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="relative min-h-[280px] lg:col-span-5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc(s.offerImage || '/images/hero/dal-sunset.webp')} alt={s.offerTitle} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-brand/20 to-transparent" />
                </div>
                <div className="lattice-dark bg-brand p-8 text-white sm:p-12 lg:col-span-7">
                  <span className="inline-flex items-center gap-2 rounded-full bg-gold/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gold ring-1 ring-gold/40">
                    <Sparkles className="h-3.5 w-3.5" /> {s.offerBadge}
                  </span>
                  <h2 className="mt-5 font-serif text-3xl font-bold leading-tight sm:text-5xl">{s.offerTitle}</h2>
                  <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">{s.offerText}</p>
                  {s.offerNote && <p className="mt-3 text-xs text-gold/90">{s.offerNote}</p>}
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/booking?special=Kashmir%20Special%20Offer" className="btn-gold">Claim This Offer — Enquire</Link>
                    <Link href="/packages" className="inline-flex items-center justify-center rounded-full border border-white/35 px-6 py-3 text-sm font-bold text-white hover:bg-white hover:text-brand">
                      Browse Eligible Packages
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
  );
}

export function HomeLiveCta() {
  const { settings: s } = useSiteSettings();
  return (
    <>
      {/* Bottom CTA */}
      <section className="bg-[#09261D] py-16 text-white sm:py-20 lattice-dark">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Compass className="mx-auto mb-4 h-10 w-10 text-gold" />
          <h2 className="font-serif text-3xl font-bold sm:text-5xl">{s.ctaTitle || 'Your Kashmir Story Begins With a Hello'}</h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">{s.ctaText}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/booking" className="btn-gold px-8 py-4">Start Planning My Trip</Link>
            <Link href="/contact" className="inline-flex items-center justify-center rounded-full border border-white/35 px-8 py-4 text-sm font-bold text-white hover:bg-white hover:text-brand">Contact Us</Link>
          </div>
          {(s.contactEmail || safeWebUrl(s.socialYoutube) || safeWebUrl(s.socialInstagram)) && (
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5 text-xs" data-home-contact-socials="1">
              {s.contactEmail && (
                <a href={`mailto:${s.contactEmail}`} className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/25 bg-white/5 px-4 py-2.5 font-semibold text-white transition hover:bg-gold hover:text-brand hover:border-gold">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="break-all">{s.contactEmail}</span>
                </a>
              )}
              {safeWebUrl(s.socialYoutube) && (
                <a href={s.socialYoutube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 font-bold text-white transition hover:bg-gold hover:text-brand hover:border-gold">
                  <YoutubeIcon size={16} /> YouTube
                </a>
              )}
              {safeWebUrl(s.socialInstagram) && (
                <a href={s.socialInstagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 font-bold text-white transition hover:bg-gold hover:text-brand hover:border-gold">
                  <InstagramIcon size={16} /> Instagram
                </a>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
