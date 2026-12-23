import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { AdminLoginForm } from '@/components/admin/login-form';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Secure Admin Sign In',
  robots: { index: false, follow: false, nocache: true }
};

export default async function AdminLoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/admin');

  const demoMode = process.env.ADMIN_DEMO_MODE === 'true';

  return (
    <main className="flex min-h-screen flex-col lg:flex-row">
      {/* Left visual brand panel */}
      <div className="relative hidden w-full overflow-hidden bg-[#07251B] lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-14 xl:p-20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero/dal-sunset.webp"
          alt="Sunset over Dal Lake, Srinagar"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#061b14]/95 via-[#07251B]/85 to-[#0E3B2E]/60" />
        <div className="lattice-dark pointer-events-none absolute inset-0 opacity-50" />

        <div className="relative z-10 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/favicon.svg" alt="" className="h-11 w-11 rounded-xl bg-white/10 p-1.5" />
          <div>
            <p className="font-serif text-2xl font-bold tracking-wide text-white">Talib Tours and Travels</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#E3C26B]">Tour &amp; Travels</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="inline-block rounded-full border border-[#C99A3B]/40 bg-[#C99A3B]/15 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#E9CE85]">
            Official Business Console
          </span>
          <h1 className="mt-6 font-serif text-5xl font-bold leading-[1.1] text-white xl:text-6xl">
            Your Kashmir,<br /> Managed Live.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-white/75">
            Update packages, valleys, legends and stories. Track every tour booking and guest message. Control WhatsApp, contact details and the look of your public website instantly.
          </p>
        </div>

        <p className="relative z-10 text-xs text-white/50">Discover Kashmir – Paradise on Earth. · Private Admin Area</p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center bg-[#F6F8F6] px-4 py-12 sm:px-8">
        <AdminLoginForm demoMode={demoMode} />
      </div>
    </main>
  );
}
