import type { Metadata } from 'next';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import {
  Heart, Users, Sparkles, Wallet, Mountain, Globe2, CalendarDays, Compass,
  ShieldCheck, BadgeCheck, Snowflake, Flower2, Sun, ArrowRight, Award, MapPin, Clock, Trees
} from 'lucide-react';
import {
  getPublicSettings, getEnabledPackages, getEnabledDestinations,
  getEnabledTestimonials, getEnabledFaqs, CATEGORIES
} from '@/lib/queries';
import { HomeHero } from '@/components/site/hero';
import { DestinationCard, PackageCard } from '@/components/site/cards';
import { SectionHeading } from '@/components/site/section';
import { TestimonialsSection } from '@/components/site/testimonials';
import { FaqAccordion } from '@/components/site/faq-accordion';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: { absolute: `${s.siteName} | ${s.tagline}` },
    description: `Book Kashmir holidays with ${s.siteName}: luxury family tours, honeymoon packages, Gulmarg & Pahalgam trips, offbeat Gurez & Bangus explorations. ${s.tagline}`,
    alternates: { canonical: '/' },
    openGraph: {
      title: `${s.homepageHeading} — ${s.siteName}`,
      description: s.tagline,
      url: '/',
      images: [{ url: '/images/hero/dal-sunset.webp', width: 1200, height: 750 }]
    }
  };
}

const CATEGORY_META: Record<string, { icon: typeof Heart; blurb: string; image: string }> = {
  'Kashmir family packages': { icon: Users, blurb: 'Gentle pacing & cosy stays for all ages', image: '/images/packages/family-snow.webp' },
  'Honeymoon packages': { icon: Heart, blurb: 'Romance on Dal Lake & snowy valleys', image: '/images/packages/honeymoon-snow.webp' },
  'Luxury Kashmir tours': { icon: Sparkles, blurb: '5★ retreats, suites & premium service', image: '/images/packages/luxury-houseboat.webp' },
  'Budget-friendly tours': { icon: Wallet, blurb: 'Clean stays & smart value itineraries', image: '/images/hero/dal-shikaras.webp' },
  'Adventure tours': { icon: Mountain, blurb: 'Gondola, treks, skiing & high meadows', image: '/images/experiences/skiing.webp' },
  'Group tours': { icon: Globe2, blurb: 'Friends, corporates & large families', image: '/images/packages/group-forest.webp' },
  'Customized tours': { icon: CalendarDays, blurb: 'Built around your dates & dreams', image: '/images/packages/wild-meadow.webp' },
  'Weekend packages': { icon: Compass, blurb: 'Quick 3–4 night Himalayan getaways', image: '/images/destinations/doodhpathri.webp' }
};

export default function HomePage() {
  const s = getPublicSettings();
  const allPackages = getEnabledPackages();
  const featuredPkgs = allPackages.filter((p) => p.featured).slice(0, 6);
  const packagesToShow = featuredPkgs.length >= 3 ? featuredPkgs : allPackages.slice(0, 6);
  const allDests = getEnabledDestinations();
  const featuredDests = allDests.filter((d) => d.featured).slice(0, 8);
  const destsToShow = featuredDests.length >= 4 ? featuredDests : allDests.slice(0, 8);
  const testimonials = getEnabledTestimonials();
  const faqs = getEnabledFaqs();

  return (
    <>
      <HomeHero />

      {/* Brand promise ribbon */}
      <section className="relative z-20 -mt-8 px-4 sm:px-6 lg:px-8" aria-label="Our service highlights">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 rounded-3xl border border-gold/25 bg-white p-5 shadow-luxury sm:grid-cols-3 sm:p-6">
          <div className="flex items-start gap-3.5 sm:justify-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand"><ShieldCheck className="h-6 w-6" /></div>
            <div>
              <h2 className="font-bold text-slate-900">Transparent Local Pricing</h2>
              <p className="text-xs text-slate-500">Clear quotes, itemised inclusions, zero pressure.</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 sm:justify-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gold/15 text-[#9A7123]"><MapPin className="h-6 w-6" /></div>
            <div>
              <h2 className="font-bold text-slate-900">Born &amp; Based in Kashmir</h2>
              <p className="text-xs text-slate-500">Local drivers, local hosts, real valley know-how.</p>
            </div>
          </div>
          <div className="flex items-start gap-3.5 sm:justify-center">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-mountain/10 text-mountain"><Clock className="h-6 w-6" /></div>
            <div>
              <h2 className="font-bold text-slate-900">On-Trip Care, Around the Clock</h2>
              <p className="text-xs text-slate-500">Dedicated support from airport arrival to drop.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Package categories showcase */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Curated For Every Traveller"
            title="Find the Kashmir Trip That Fits Your Heart"
            description="Eight thoughtfully designed travel styles — customise any of them to match your dates, group size and comfort level."
            action={{ href: '/packages', label: 'View All Packages' }}
          />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat, i) => {
              const meta = CATEGORY_META[cat] || CATEGORY_META['Customized tours'];
              const Icon = meta.icon;
              return (
                <Link
                  key={cat}
                  href={`/packages?category=${encodeURIComponent(cat)}`}
                  className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl bg-brand p-5 text-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-luxury"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc(meta.image)} alt={cat} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#051b14]/92 via-[#082a20]/55 to-black/10" />
                  <div className="relative">
                    <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold/90 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-serif text-2xl font-bold leading-tight">{cat}</h3>
                    <p className="mt-1 text-xs text-white/75">{meta.blurb}</p>
                  </div>
                  <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-gold">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dal Lake & Shikara Editorial Story Section */}
      <section className="lattice-bg bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-t-[12rem] rounded-b-3xl border-[6px] border-white shadow-luxury">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc("/images/hero/dal-sunset.webp")} alt="Sunset shikara boats drifting on Dal Lake, Srinagar" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-8 -right-4 hidden w-56 overflow-hidden rounded-3xl border-4 border-white shadow-luxury sm:block lg:-right-8 lg:w-64">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc("/images/destinations/srinagar-3.webp")} alt="Floating market on Dal Lake" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="absolute left-6 top-6 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-brand shadow-lg backdrop-blur">
              <Snowflake className="mr-1.5 inline h-3.5 w-3.5 text-mountain" /> Srinagar · The Summer Capital
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="mb-3 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.28em] text-[#9A7123]">
              <span className="h-[1.5px] w-7 bg-gold" /> Iconic Dal Lake &amp; Shikara Heritage
            </div>
            <h2 className="font-serif text-4xl font-bold leading-tight text-brand sm:text-5xl">
              Let Dal Lake’s Gentle Rhythm Set the Pace of Your Holiday
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-600">
              Glide past floating gardens on a hand-carved wooden shikara as the Himalayas turn rose-gold at sunset. Wake up in a cedar-carved houseboat to the aroma of saffron Kahwa and freshly baked Kashmiri bread. Dal Lake is not just a sightseeing stop — it is Kashmir’s living, breathing soul.
            </p>
            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-ivory p-4">
                <div className="flex items-center gap-2 font-bold text-brand"><Compass className="h-4 w-4 text-gold" /> Sunrise &amp; Sunset Cruises</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">Private one-hour shikara rides arranged around quiet ghats for the best light and calmest water.</p>
              </div>
              <div className="rounded-2xl bg-ivory p-4">
                <div className="flex items-center gap-2 font-bold text-brand"><Trees className="h-4 w-4 text-gold" /> Mughal Garden Strolls</div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">Nishat Bagh, Shalimar Bagh and Chashme Shahi — terraced fountains, chinars and royal history.</p>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/destination/dal-lake" className="btn-primary">Discover Dal Lake</Link>
              <Link href="/destination/srinagar" className="btn-outline">Srinagar Guide</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Popular Destinations"
            title="Paradise, One Valley at a Time"
            description="From iconic alpine resorts and serene lakes to far-flung valleys of North and South Kashmir — explore with local insights on weather, routes and best seasons."
            action={{ href: '/destinations', label: `Explore All ${allDests.length} Destinations` }}
          />
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {destsToShow.map((d) => <DestinationCard key={d.id} dest={d} />)}
          </div>
        </div>
      </section>

      {/* Snow Mountains + Gulmarg & Pahalgam Spotlight */}
      <section className="relative overflow-hidden bg-[#09261D] py-20 text-white sm:py-24 lattice-dark">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Snowy Peaks, Pine Valleys"
            title="Gulmarg’s Alpine Magic & Pahalgam’s Pine Forests"
            description="Two sides of the Pir Panjal — one crowned with gondolas and powder snow, the other whispering through towering deodars beside the Lidder."
            light
            align="left"
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {[
              {
                title: 'Gulmarg — Meadow of Flowers',
                tag: 'Asia’s Highest Gondola Ride',
                img: '/images/destinations/gulmarg.webp',
                desc: 'In winter, Gulmarg is Kashmir’s white wonderland for skiing and snow play. In summer and autumn, wildflowers carpet wide meadows beneath snow-capped Apharwat.',
                points: ['Two-stage Gulmarg Gondola up Mount Apharwat', 'World-class winter skiing & snowboarding', 'St. Mary’s Church, Maharani Temple & golf course'],
                href: '/destination/gulmarg',
                cta: 'Explore Gulmarg'
              },
              {
                title: 'Pahalgam — Valley of Shepherds',
                tag: 'Lidder River · Betaab · Aru',
                img: '/images/destinations/pahalgam.webp',
                desc: 'A serene valley where the turquoise Lidder River tumbles through pine forests, village pastures and horse meadows — perfect for families and honeymooners alike.',
                points: ['Aru Valley, Betaab Valley & Chandanwari trails', 'Baisaran pine-meadow pony rides', 'Riverside cafes, trout meals & forest walks'],
                href: '/destination/pahalgam',
                cta: 'Explore Pahalgam'
              }
            ].map((card) => (
              <article key={card.title} className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-2xl backdrop-blur">
                <div className="relative h-72 overflow-hidden sm:h-80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc(card.img)} alt={card.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071e16] via-[#071e16]/20 to-transparent" />
                  <span className="absolute left-5 top-5 rounded-full bg-gold px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">{card.tag}</span>
                  <h3 className="absolute bottom-5 left-6 font-serif text-3xl font-bold text-white sm:text-4xl">{card.title}</h3>
                </div>
                <div className="p-6 sm:p-8">
                  <p className="text-sm leading-relaxed text-white/75">{card.desc}</p>
                  <ul className="mt-5 space-y-2 text-sm text-white/90">
                    {card.points.map((p) => (
                      <li key={p} className="flex items-center gap-2.5"><span className="h-1.5 w-1.5 rounded-full bg-gold" /> {p}</li>
                    ))}
                  </ul>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link href={card.href} className="btn-gold">{card.cta}</Link>
                    <Link href="/packages" className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-xs font-bold text-white transition hover:bg-white hover:text-brand">
                      See Matching Tours
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Seasonal strip */}
          <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { icon: Flower2, t: 'Spring · Mar–Apr', s: 'Almond blooms & Tulip Garden' },
              { icon: Sun, t: 'Summer · May–Aug', s: 'Lush meadows & gentle weather' },
              { icon: Trees, t: 'Autumn · Sep–Nov', s: 'Golden chinar leaves & crisp skies' },
              { icon: Snowflake, t: 'Winter · Dec–Feb', s: 'Powder snow, Gondola & fireside stays' }
            ].map((item) => (
              <div key={item.t} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-center sm:p-5">
                <item.icon className="mx-auto mb-2 h-6 w-6 text-gold" />
                <div className="text-sm font-bold text-white">{item.t}</div>
                <div className="mt-1 text-xs text-white/65">{item.s}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Packages */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Featured Tour Packages"
            title="Our Most Loved Kashmir Itineraries"
            description="Handcrafted itineraries with clear day-wise plans, handpicked stays, private transport and honest inclusions. Prices are starting twin-sharing rates."
            action={{ href: '/packages', label: `Browse All ${allPackages.length} Packages` }}
          />
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {packagesToShow.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)}
          </div>
        </div>
      </section>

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
                {s.introText.split('\n\n').filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <div className="mt-8">
                <Link href="/about" className="btn-primary">More About Our Story</Link>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {s.aboutTrust.map((item, i) => {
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

      {/* Special Offers (Admin editable) */}
      {s.offerTitle && (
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
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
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
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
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
      )}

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
        </div>
      </section>
    </>
  );
}
