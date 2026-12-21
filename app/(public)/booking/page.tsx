import type { Metadata } from 'next';
import { getPublicSettings, getEnabledPackages, getEnabledDestinations } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { BookingForm, type BookingPrefill } from '@/components/site/booking-form';
import { BookingSidePanel } from '@/components/site/booking-sidepanel';
import { IS_STATIC_SITE } from '@/lib/site-utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: 'Book Your Kashmir Tour — Enquiry & Holiday Planning',
    description: IS_STATIC_SITE
      ? `Plan your Kashmir trip with ${s.siteName} and send your enquiry directly via WhatsApp or email for a personalised itinerary and quote. ${s.tagline}`
      : `Submit a booking enquiry to ${s.siteName} and get a personalised Kashmir itinerary, hotel and transport quote with a dedicated reference number. ${s.tagline}`,
    alternates: { canonical: '/booking' },
    openGraph: {
      title: `Book Your Kashmir Holiday | ${s.siteName}`,
      description: s.tagline,
      url: '/booking',
      images: [{ url: '/images/hero/pahalgam-valley.webp', width: 1200, height: 750 }]
    }
  };
}

export default async function BookingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === 'string' ? (sp[k] as string).slice(0, 250) : undefined);
  const prefill: BookingPrefill = {
    packageId: pick('packageId'),
    package: pick('package'),
    destination: pick('destination'),
    hotel: pick('hotel'),
    hotelCategory: pick('hotelCategory'),
    vehicle: pick('vehicle'),
    enquiryType: pick('enquiryType'),
    special: pick('special')
  };

  return (
    <>
      <PageHero
        kicker="Plan Your Kashmir Holiday"
        title="Book Your Kashmir Tour Enquiry"
        subtitle={
          IS_STATIC_SITE
            ? 'Fill in your travel details below and send them straight to our team via WhatsApp (or email) to receive a tailor-made itinerary and transparent quotation.'
            : 'Fill in your travel details below to receive a tailor-made itinerary and transparent quotation. You will receive a unique booking reference number right away.'
        }
        image="/images/hero/pahalgam-valley.webp"
        breadcrumbs={[{ label: 'Book Your Tour' }]}
      />

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <BookingForm
                packages={getEnabledPackages()}
                destinations={getEnabledDestinations()}
                prefill={prefill}
              />
            </div>
            <aside className="lg:col-span-4">
              <BookingSidePanel />
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
