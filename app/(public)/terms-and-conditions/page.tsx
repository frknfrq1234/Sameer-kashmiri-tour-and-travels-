import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { MarkdownLite } from '@/components/markdown-lite';
import { FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: `Terms & Conditions — ${s.siteName}`,
    description: `Booking terms, payment, hotel policies, transport rules and travel conditions for ${s.siteName}.`,
    alternates: { canonical: '/terms-and-conditions' },
    robots: { index: true, follow: true }
  };
}

export default function TermsPage() {
  const s = getPublicSettings();
  return (
    <>
      <PageHero
        kicker="Transparent Travel Terms"
        title="Terms & Conditions"
        subtitle="Clear expectations for a smooth, worry-free Kashmir holiday."
        image="/images/hero/pahalgam-valley.webp"
        breadcrumbs={[{ label: 'Terms & Conditions' }]}
      />
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-card sm:p-12">
            <div className="mb-8 flex items-center gap-3 rounded-2xl bg-emerald-50/80 p-4 text-xs font-semibold text-brand">
              <FileText className="h-6 w-6 shrink-0 text-gold" />
              <span>{s.siteName} · These terms work together with your personalised quotation and booking voucher.</span>
            </div>
            <MarkdownLite text={s.termsContent} />
          </div>
        </div>
      </section>
    </>
  );
}
