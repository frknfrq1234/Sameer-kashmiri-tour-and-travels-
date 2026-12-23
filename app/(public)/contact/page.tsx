import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicSettings, getEnabledDestinations, getEnabledPackages } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { BookingForm } from '@/components/site/booking-form';
import { ContactDetailsGrid } from '@/components/site/contact-panel';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: `Contact ${s.siteName} — Talk to Our Kashmir Travel Experts`,
    description: `Get in touch with ${s.siteName} for customised Kashmir holidays, hotel bookings and transport. Send us a message or connect via our listed contact details.`,
    alternates: { canonical: '/contact' },
    openGraph: {
      title: `Contact ${s.siteName}`,
      description: 'We would love to help plan your Kashmir journey.',
      url: '/contact',
      images: [{ url: '/images/hero/dal-sunset.webp', width: 1200, height: 750 }]
    }
  };
}

export default function ContactPage() {
  return (
    <>
      <PageHero
        kicker="We Are Here To Help"
        title="Let’s Talk About Your Kashmir Trip"
        subtitle="Questions about seasons, hotel choices, offbeat valleys or custom family plans? Write to us — every message reaches our real local team."
        image="/images/about/about-hero.webp"
        breadcrumbs={[{ label: 'Contact Us' }]}
      />

      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          <ContactDetailsGrid />

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <BookingForm packages={getEnabledPackages()} destinations={getEnabledDestinations()} mode="contact" />
            </div>
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-card">
                <h2 className="font-serif text-2xl font-bold text-brand">What Happens After You Write?</h2>
                <ol className="mt-5 space-y-5 text-sm text-slate-600">
                  <li className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">1</span>
                    <span>Your message is saved securely in our enquiry system and given a reference number on screen.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">2</span>
                    <span>A member of our Kashmir team reviews your question and replies on your phone number or email.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">3</span>
                    <span>If you want a full package, we prepare a clear written itinerary and quote tailored to your dates and budget.</span>
                  </li>
                </ol>
                <p className="mt-6 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
                  Your personal information is used only to respond to your enquiry and arrange your trip. Read our <Link href="/privacy-policy" className="font-semibold text-brand underline">Privacy Policy</Link> to learn more.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
