import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/queries';
import { PageHero } from '@/components/site/section';
import { LivePolicyHeroSubtitle, LivePolicyMetaLine, LivePolicyMarkdown } from '@/components/site/live-text';
import { ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const s = getPublicSettings();
  return {
    title: `Privacy Policy — ${s.siteName}`,
    description: `Privacy policy and data protection practices of ${s.siteName} for website visitors and travellers.`,
    alternates: { canonical: '/privacy-policy' },
    robots: { index: true, follow: true }
  };
}

export default function PrivacyPolicyPage() {
  const s = getPublicSettings();
  return (
    <>
      <PageHero
        kicker="Your Privacy Matters"
        title="Privacy Policy"
        subtitle={<LivePolicyHeroSubtitle />}
        image="/images/hero/dal-night-blue.webp"
        breadcrumbs={[{ label: 'Privacy Policy' }]}
      />
      <section className="bg-ivory py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-card sm:p-12">
            <div className="mb-8 flex items-center gap-3 rounded-2xl bg-emerald-50/80 p-4 text-xs font-semibold text-brand">
              <ShieldCheck className="h-6 w-6 shrink-0 text-gold" />
              <span><LivePolicyMetaLine kind="privacy" /></span>
            </div>
            <LivePolicyMarkdown kind="privacy" initialText={s.privacyPolicy} />
          </div>
        </div>
      </section>
    </>
  );
}
