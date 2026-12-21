import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'Admin Panel — Sameer Kashmiri Tour & Travels', template: '%s — Admin' },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-scope min-h-screen bg-[#F3F5F4] text-slate-800 font-sans">{children}</div>;
}
