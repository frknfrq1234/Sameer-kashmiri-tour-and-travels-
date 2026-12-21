import type { Metadata, Viewport } from 'next';
import '@fontsource/manrope/latin-400.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-600.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-700.css';
import './globals.css';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://www.sameerkashmirtravels.com';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL.startsWith('http') ? BASE_URL : `https://${BASE_URL}`),
  title: {
    default: 'SAMEER KASHMIRI TOUR & TRAVELS | Discover Kashmir – Paradise on Earth.',
    template: '%s | SAMEER KASHMIRI TOUR & TRAVELS'
  },
  description:
    'Experience Kashmir with SAMEER KASHMIRI TOUR & TRAVELS — curated family holidays, honeymoons, luxury tours, mountain transport, hotels and offbeat valley journeys. Discover Kashmir – Paradise on Earth.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'SAMEER KASHMIRI TOUR & TRAVELS',
    locale: 'en_IN'
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0E3B2E'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
