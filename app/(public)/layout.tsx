import type { Metadata } from 'next';
import { getPublicSettings } from '@/lib/queries';
import { SiteSettingsProvider } from '@/components/site/settings-provider';
import { SiteHeader } from '@/components/site/header';
import { SiteFooter } from '@/components/site/footer';
import { FloatingActions, PageViewBeacon, AutoRefreshOnFocus, IntroLoader } from '@/components/site/extras';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = getPublicSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com';
  return {
    metadataBase: new URL(baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`),
    title: {
      default: `${settings.siteName} | ${settings.tagline}`,
      template: `%s | ${settings.siteName}`
    },
    description: settings.footerAbout || settings.tagline,
    icons: { icon: settings.faviconUrl || '/favicon.svg' },
    openGraph: {
      siteName: settings.siteName,
      type: 'website',
      locale: 'en_IN',
      images: settings.heroSlides[0]?.image ? [{ url: settings.heroSlides[0].image, width: 1200, height: 750 }] : ['/images/hero/dal-sunset.webp']
    }
  };
}


function hexToRgbTriplet(hex: string, fallback: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export default function PublicSiteLayout({ children }: { children: React.ReactNode }) {
  const settings = getPublicSettings();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com').replace(/\/+$/, '');

  const travelAgencyJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: settings.siteName,
    slogan: settings.tagline,
    description: settings.footerAbout,
    url: siteUrl + '/',
    logo: settings.logoUrl ? (settings.logoUrl.startsWith('http') ? settings.logoUrl : siteUrl + settings.logoUrl) : siteUrl + '/favicon.svg',
    image: siteUrl + '/images/hero/dal-sunset.webp',
    telephone: settings.contactPhone || undefined,
    email: settings.contactEmail || undefined,
    address: settings.businessAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: settings.businessAddress,
          addressLocality: 'Srinagar',
          addressRegion: 'Jammu and Kashmir',
          addressCountry: 'IN'
        }
      : undefined,
    areaServed: {
      '@type': 'Place',
      name: 'Kashmir Valley, Jammu and Kashmir, India'
    },
    sameAs: [settings.socialFacebook, settings.socialInstagram, settings.socialYoutube, settings.socialTwitter, settings.socialLinkedin].filter(Boolean)
  };

  return (
    <SiteSettingsProvider initialSettings={{ ...settings, privacyPolicy: '', termsContent: '' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(travelAgencyJsonLd).replace(/</g, '\\u003c') }} />
      <div
        className="flex min-h-screen flex-col bg-ivory"
        style={{
          '--brand-primary': settings.brandPrimary,
          '--brand-primary-rgb': hexToRgbTriplet(settings.brandPrimary, '14 59 46'),
          '--brand-gold': settings.brandGold,
          '--brand-gold-rgb': hexToRgbTriplet(settings.brandGold, '201 154 59'),
          '--brand-mountain': settings.brandMountain,
          '--brand-mountain-rgb': hexToRgbTriplet(settings.brandMountain, '45 93 124'),
          '--brand-ivory': settings.brandIvory,
          '--brand-ivory-rgb': hexToRgbTriplet(settings.brandIvory, '247 245 239')
        } as React.CSSProperties}
      >
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-xl focus:bg-brand focus:px-5 focus:py-3 focus:text-white">
          Skip to main content
        </a>
        <IntroLoader />
        <PageViewBeacon />
        <AutoRefreshOnFocus />
        <SiteHeader />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <FloatingActions />
      </div>
    </SiteSettingsProvider>
  );
}
