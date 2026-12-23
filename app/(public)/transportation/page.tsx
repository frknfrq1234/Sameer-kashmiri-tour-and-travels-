import type { Metadata } from 'next';
import Link from 'next/link';
import { Plane, Compass, Mountain, ShieldCheck, Clock, Users, Route, ArrowRight } from 'lucide-react';
import { getPublicSettings, getEnabledVehicles } from '@/lib/queries';
import { PageHero, SectionHeading } from '@/components/site/section';
import { LiveSettingField } from '@/components/site/live-text';
import { formatINR } from '@/lib/site-utils';
import { TransportExplorer } from './transport-explorer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Kashmir Transportation — Sedan, SUV, Innova, Tempo Traveller & Luxury Cabs',
    description: `Book reliable Kashmir transport with ${s.siteName}: Sedans, SUVs, Innova Crysta, Tempo Travellers, Luxury vehicles, Srinagar Airport pickup & drop, full-day sightseeing and outstation tours.`,
    alternates: { canonical: '/transportation' },
    openGraph: {
      title: `Kashmir Transportation Services | ${s.siteName}`,
      description: 'Clean cabs, mountain-experienced drivers and transparent daily fares across Kashmir.',
      url: '/transportation',
      images: [{ url: '/images/banners/transport-banner.webp', width: 1200, height: 750 }]
    }
  };
}

export default function TransportationPage() {
  const s = getPublicSettings();
  const vehicles = getEnabledVehicles();
  const minAirport = vehicles.length ? Math.min(...vehicles.filter((v) => v.airportPickupPrice > 0).map((v) => v.airportPickupPrice), Infinity) : 1200;

  return (
    <>
      <PageHero
        kicker="Journey in Comfort & Safety"
        title="Private Cabs, Mountain-Ready SUVs & Group Coaches"
        subtitle={<LiveSettingField field="transportIntro" fallback={s.transportIntro || 'Explore Kashmir’s mountains comfortably with clean, well-maintained vehicles and courteous local drivers.'} />}
        image="/images/banners/transport-banner.webp"
        breadcrumbs={[{ label: 'Transportation' }]}
      />

      {/* 3 Core Services — Airport pickup/drop, Full-day sightseeing, Outstation */}
      <section className="border-b border-emerald-900/10 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Flexible Transport Services"
            title="Choose How You Want to Travel"
            description="Whether you need a reliable airport transfer, a dedicated sightseeing cab for the day, or an outstation road trip into the valleys."
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: Plane,
                title: 'Airport Pickup & Drop',
                tag: minAirport < Infinity ? `Starting ${formatINR(minAirport)} per car` : 'Custom Quote',
                desc: 'Smooth arrivals and departures to/from Srinagar Sheikh ul-Alam International Airport with meet-at-arrival coordination and luggage help.',
                points: ['Srinagar Airport to Srinagar hotels & shikara ghats', 'Toll/parking transparency explained in advance', 'Flight delay tracking by your local coordinator'],
                href: `/booking?enquiryType=transport&package=${encodeURIComponent('Airport Pickup & Drop')}&vehicle=${encodeURIComponent('Srinagar Airport Transfer')}`
              },
              {
                icon: Compass,
                title: 'Full-Day Sightseeing',
                tag: vehicles.length ? `From ${formatINR(Math.min(...vehicles.map((v) => v.pricePerDay)))} / day` : 'Custom Quote',
                desc: 'A dedicated vehicle for a full day of sightseeing — Mughal Gardens, Shankaracharya, old Srinagar bazaars or full-day trips to Gulmarg, Sonamarg or Pahalgam.',
                points: ['Standard 8–10 hour touring window', 'Local driver recommendations for food stops', 'Local union taxis arranged for inner valleys where needed'],
                href: `/booking?enquiryType=transport&package=${encodeURIComponent('Full-Day Sightseeing Cab')}`
              },
              {
                icon: Mountain,
                title: 'Outstation & Multi-Day Tours',
                tag: 'Gulmarg · Pahalgam · Sonamarg · Offbeat',
                desc: 'Point-to-point mountain transfers or complete multi-day private vehicles accompanying your family or group across Kashmir and offbeat valleys.',
                points: ['Intercity & valley transfers with hill driver', 'Multi-day stays planned around your hotel nights', 'Gurez, Bangus & Yusmarg SUV route advice'],
                href: `/booking?enquiryType=transport&package=${encodeURIComponent('Outstation Kashmir Tour')}`
              }
            ].map((srv) => (
              <div key={srv.title} className="flex flex-col rounded-3xl border border-emerald-900/10 bg-slate-50 p-6 shadow-card sm:p-8">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-gold"><srv.icon className="h-6 w-6" /></div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A5818]">{srv.tag}</span>
                <h3 className="mt-1 font-serif text-2xl font-bold text-brand sm:text-3xl">{srv.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{srv.desc}</p>
                <ul className="mt-4 space-y-2 text-xs text-slate-700">
                  {srv.points.map((p) => <li key={p} className="flex items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /> {p}</li>)}
                </ul>
                <Link href={srv.href} className="btn-primary mt-6 text-xs">
                  Enquire / Book <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TransportExplorer initialVehicles={vehicles} />

      {/* Driver, safety & taxi rules info */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 rounded-3xl bg-brand p-8 text-white sm:grid-cols-3 sm:p-10 lattice-dark">
            <div className="flex items-start gap-4">
              <ShieldCheck className="h-7 w-7 shrink-0 text-gold" />
              <div>
                <h3 className="font-serif text-xl font-bold">Experienced Hill Drivers</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">Drivers familiar with mountain curves, seasonal snow stretches and local driving timings.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Clock className="h-7 w-7 shrink-0 text-gold" />
              <div>
                <h3 className="font-serif text-xl font-bold">Clear Hours &amp; Routes</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">Daily sightseeing typically covers 8–10 hours. Hill routes avoid late-night driving for guest safety.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Users className="h-7 w-7 shrink-0 text-gold" />
              <div>
                <h3 className="font-serif text-xl font-bold">Local Union Guidelines</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/75">In Pahalgam (Aru, Betaab, Chandanwari), Sonamarg interior and specific Gulmarg points, local registered union taxis are arranged separately.</p>
              </div>
            </div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-slate-500"><Route className="h-4 w-4 text-gold" /> Need help picking between Sedan, SUV and Tempo Traveller for your luggage count? Message us via <Link href="/contact" className="font-bold text-brand underline">Contact Us</Link>.</p>
        </div>
      </section>
    </>
  );
}
