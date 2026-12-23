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

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL.startsWith('http') ? BASE_URL : `https://${BASE_URL}`),
  title: {
    default: 'Talib Tours and Travels | Discover Kashmir – Paradise on Earth.',
    template: '%s | Talib Tours and Travels'
  },
  description:
    'Experience Kashmir with Talib Tours and Travels — curated family holidays, honeymoons, luxury tours, mountain transport, hotels and offbeat valley journeys. Discover Kashmir – Paradise on Earth.',
  icons: { icon: '/images/logo-icon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Talib Tours and Travels',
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
