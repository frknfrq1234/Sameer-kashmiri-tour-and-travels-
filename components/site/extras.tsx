'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowUp, Snowflake } from 'lucide-react';
import { useSiteSettings, BrandMark } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';
import { QuickContactIcons } from './quick-contact-icons';

export function FloatingActions() {
  const { whatsappUrl, settings } = useSiteSettings();
  const wa = whatsappUrl();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 650);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-4 z-30 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6">
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top of page"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-brand shadow-lg ring-1 ring-emerald-900/10 transition hover:bg-brand hover:text-white"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
      <QuickContactIcons size="floating" />
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${settings.siteName}`}
          className="group flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-3 text-sm font-bold text-white shadow-xl ring-4 ring-[#25D366]/20 transition hover:scale-105 sm:px-5"
        >
          <WhatsappIcon size={23} />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      )}
    </div>
  );
}

export function PageViewBeacon() {
  const pathname = usePathname();
  const lastSent = useRef<{ path: string; at: number }>({ path: '', at: 0 });

  useEffect(() => {
    if (IS_STATIC_SITE) return;
    // Double-safety: only track genuine public customer pages
    if (!pathname || pathname.startsWith('/admin') || pathname.startsWith('/api')) return;
    const now = Date.now();
    if (lastSent.current.path === pathname && now - lastSent.current.at < 2500) return;
    lastSent.current = { path: pathname, at: now };
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname }),
      keepalive: true
    }).catch(() => {});
  }, [pathname]);

  return null;
}

export function AutoRefreshOnFocus() {
  const router = useRouter();
  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let last = 0;
    const trigger = () => {
      const now = Date.now();
      if (now - last < 5000) return;
      last = now;
      router.refresh();
    };
    const onVis = () => { if (document.visibilityState === 'visible') trigger(); };
    window.addEventListener('focus', trigger);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('focus', trigger);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [router]);
  return null;
}

export function IntroLoader() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const { settings } = useSiteSettings();
  const siteName = settings.siteName || 'Talib Tours and Travels';

  useEffect(() => {
    try {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const seen = sessionStorage.getItem('sk_intro_seen') === '1';
      if (reduce || seen) return;
      setVisible(true);
      sessionStorage.setItem('sk_intro_seen', '1');
      const t1 = setTimeout(() => setFading(true), 950);
      const t2 = setTimeout(() => setVisible(false), 1550);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    } catch {
      // ignore storage errors
    }
  }, []);

  if (!visible) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#09261D] text-white transition-opacity duration-500 lattice-dark ${fading ? 'opacity-0' : 'opacity-100'}`}
    >
      <div className="animate-gentle-pulse">
        <BrandMark className="h-20 w-20" />
      </div>
      <div className="mt-6 font-serif text-2xl font-semibold tracking-wide text-gold sm:text-3xl">{siteName}</div>
      <div className="mt-2 text-xs uppercase tracking-[0.35em] text-white/75">{settings.tagline || 'Discover Kashmir – Paradise on Earth.'}</div>
      <div className="mt-8 h-[2px] w-40 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-full origin-left animate-shimmer bg-gradient-to-r from-transparent via-gold to-transparent bg-[length:200%_100%]" />
      </div>
    </div>
  );
}
