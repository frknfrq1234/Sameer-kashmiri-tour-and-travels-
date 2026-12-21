import type { Metadata } from 'next';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import { Compass, Eye, HeartHandshake, MapPin, ShieldCheck, CheckCircle2, Award } from 'lucide-react';
import { getPublicSettings } from '@/lib/queries';
import { PageHero, SectionHeading } from '@/components/site/section';
import { AboutCtaButtons } from '@/components/site/about-cta';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: `About ${s.siteName} — Your Kashmir Hosts`,
    description: `${s.siteName} is a Kashmir-based travel company. Learn our mission, vision, local expertise and commitment to your holiday. ${s.tagline}`,
    alternates: { canonical: '/about' },
    openGraph: {
      title: `About ${s.siteName}`,
      description: s.tagline,
      url: '/about',
      images: [{ url: '/images/about/chalet-balcony.webp', width: 1200, height: 840 }]
    }
  };
}

export default function AboutPage() {
  const s = getPublicSettings();

  return (
    <>
      <PageHero
        kicker={`${s.tagline}`}
        title="A Kashmir Journey Planned Like a Warm Invitation Home"
        subtitle="Local hearts. Honest planning. Genuine hospitality."
        image="/images/about/chalet-balcony.webp"
        breadcrumbs={[{ label: 'About Us' }]}
      />

      {/* Intro */}
      <section className="bg-ivory py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.28em] text-gold">Who We Are</p>
            <h2 className="mt-3 font-serif text-4xl font-bold leading-tight text-brand sm:text-5xl">{s.siteName}</h2>
            <div className="mt-6 space-y-5 text-base leading-[1.9] text-slate-700">
              {s.aboutIntro.split(/\n\n+/).filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { v: s.statsTravellers, l: 'Guests Hosted' },
                { v: s.statsRating, l: 'Average Rating' },
                { v: s.statsExperience, l: 'Local Experience' },
                { v: s.statsSupport, l: 'Travel Support' }
              ].map((x) => (
                <div key={x.l} className="rounded-2xl bg-white p-4 text-center shadow-card">
                  <div className="font-serif text-2xl font-bold text-brand sm:text-3xl">{x.v}</div>
                  <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{x.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5 lg:col-span-5">
            <div className="overflow-hidden rounded-t-[9rem] rounded-b-3xl border-4 border-white shadow-luxury">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc(s.aboutImage1 || '/images/about/chalet-balcony.webp')} alt="Kashmir mountain hospitality and views" loading="lazy" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="overflow-hidden rounded-3xl border-4 border-white shadow-luxury">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc(s.aboutImage2 || '/images/about/valley-vista.webp')} alt="Kashmir valley landscape explored by Sameer Kashmiri Tour & Travels" loading="lazy" className="aspect-[16/10] w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-[2rem] bg-brand p-8 text-white shadow-luxury sm:p-11 lattice-dark">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-gold"><Compass className="h-7 w-7" /></div>
              <h2 className="mt-6 font-serif text-3xl font-bold sm:text-4xl">Our Mission</h2>
              <p className="mt-4 text-base leading-relaxed text-white/85">{s.aboutMission}</p>
            </div>
            <div className="rounded-[2rem] border border-gold/30 bg-ivory p-8 shadow-card sm:p-11">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gold text-white"><Eye className="h-7 w-7" /></div>
              <h2 className="mt-6 font-serif text-3xl font-bold text-brand sm:text-4xl">Our Vision</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-700">{s.aboutVision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Trust Us */}
      <section className="lattice-bg bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Why Travellers Trust Us"
            title="Promises We Keep, Every Single Trip"
            description="Our reputation in Kashmir is built on clear communication, honest local guidance and genuine care for our guests."
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {s.aboutTrust.map((item, i) => {
              const sep = item.indexOf('—');
              const t = sep > 0 ? item.slice(0, sep).trim() : `Trust Promise ${i + 1}`;
              const body = sep > 0 ? item.slice(sep + 1).trim() : item;
              return (
                <div key={t} className="rounded-3xl bg-white p-7 shadow-card ring-1 ring-emerald-900/5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-gold"><ShieldCheck className="h-6 w-6" /></span>
                    <span className="font-serif text-3xl font-bold text-gold/40">0{i + 1}</span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-brand">{t}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer satisfaction commitment + Expertise */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-emerald-900/10 bg-ivory p-8 sm:p-10">
              <HeartHandshake className="h-10 w-10 text-gold" />
              <h2 className="mt-5 font-serif text-3xl font-bold text-brand sm:text-4xl">Our Commitment to Customer Satisfaction</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-slate-700">{s.aboutCommitment}</p>
              <ul className="mt-6 space-y-2.5 text-sm font-medium text-slate-700">
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Written itineraries and transparent inclusion lists</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Careful hotel and houseboat selection</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" /> Direct access to our team while you travel</li>
              </ul>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="h-full rounded-3xl bg-[#09261D] p-8 text-white sm:p-10 lattice-dark">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold"><Award className="h-4 w-4" /> Local Tourism Expertise</div>
              <h2 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">Born in Kashmir. Built on Knowing Kashmir.</h2>
              <p className="mt-5 text-sm leading-relaxed text-white/85 sm:text-base">{s.aboutExpertise}</p>
              <div className="mt-7 flex flex-wrap gap-2">
                {['Srinagar', 'Gulmarg', 'Pahalgam', 'Sonamarg', 'Doodhpathri', 'Gurez Valley', 'Bangus Valley', 'Kokernag', 'Verinag', 'Aharbal'].map((place) => (
                  <Link key={place} href={`/destinations`} className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-gold">
                    <MapPin className="h-3 w-3" /> {place}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ivory py-16 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4">
          <h2 className="font-serif text-3xl font-bold text-brand sm:text-5xl">Come Experience Kashmir With Family</h2>
          <p className="mt-3 text-sm text-slate-600">Not just guests — guests welcomed like family, at {s.siteName}.</p>
          <AboutCtaButtons />
        </div>
      </section>
    </>
  );
}
