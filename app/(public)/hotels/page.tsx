import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, Waves, Flame, CheckCircle2 } from 'lucide-react';
import { getPublicSettings, getEnabledHotels } from '@/lib/queries';
import { PageHero, SectionHeading } from '@/components/site/section';
import { LiveSettingField } from '@/components/site/live-text';
import { HotelsExplorer } from './hotels-explorer';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Kashmir Hotels & Houseboats — Curated Stays in Srinagar, Gulmarg & Pahalgam',
    description: `Find comfortable Kashmir stays with ${s.siteName} — luxury resorts, 3★ and 4★ family hotels, boutique heritage stays, deluxe houseboats on Dal Lake and mountain camps.`,
    alternates: { canonical: '/hotels' },
    openGraph: {
      title: `Kashmir Hotels & Houseboats | ${s.siteName}`,
      description: 'Handpicked hotels, houseboats and cottages in Srinagar, Gulmarg, Pahalgam and Sonamarg.',
      url: '/hotels',
      images: [{ url: '/images/hotels/houseboat-row.webp', width: 1200, height: 800 }]
    }
  };
}

export default function HotelsPage() {
  const s = getPublicSettings();
  const hotels = getEnabledHotels();

  return (
    <>
      <PageHero
        kicker="Handpicked Stays & Houseboats"
        title="Sleep Amid Himalayan Beauty and Warm Kashmiri Hospitality"
        subtitle={<LiveSettingField field="hotelsIntro" fallback={s.hotelsIntro || 'From carved houseboats on Dal Lake to snow-view resorts in Gulmarg and pine cottages in Pahalgam.'} />}
        image="/images/hotels/houseboat-dal.webp"
        breadcrumbs={[{ label: 'Hotels' }]}
      />

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: Waves, title: 'Dal Lake Deluxe Houseboats', text: 'Walnut-carved interiors, cosy bedding, front decks and morning shikara transfers to the shore.' },
            { icon: Building2, title: 'Family & Budget Hotels', text: 'Clean en-suite rooms, reliable water heaters, lift access and easy reach to markets & restaurants.' },
            { icon: Flame, title: 'Winter-Ready Heated Stays', text: 'Options with room heaters, bukharis or central heating so your winter trip stays cosy.' }
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4 rounded-3xl bg-slate-50 p-6">
              <item.icon className="h-7 w-7 shrink-0 text-gold" />
              <div>
                <h2 className="font-serif text-xl font-bold text-brand">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <HotelsExplorer initialHotels={hotels} />

      <section className="bg-brand py-16 text-white lattice-dark">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">Already Picked a Tour Package?</h2>
            <p className="mt-3 max-w-2xl text-sm text-white/80">Every package in our collection already includes accommodation with breakfast (and specified dinners). Let us know if you want to upgrade to 4★ or 5★ rooms or add a houseboat night.</p>
          </div>
          <Link href="/packages" className="btn-gold shrink-0">Browse Packages with Stays</Link>
        </div>
      </section>
    </>
  );
}
