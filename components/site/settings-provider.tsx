'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import { imgSrc } from '@/lib/site-utils';

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import type { SiteSettings } from '@/lib/site-utils';
import { buildWhatsAppUrl } from '@/lib/site-utils';
import { usePublicLiveData } from './use-pages-live';

interface SiteSettingsContextValue {
  settings: SiteSettings;
  whatsappUrl: (customMessage?: string) => string;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: null as unknown as SiteSettings,
  whatsappUrl: () => ''
});

export function SiteSettingsProvider({ initialSettings, children }: { initialSettings: SiteSettings; children: React.ReactNode }) {
  const [stateSettings, setSettings] = useState<SiteSettings>(initialSettings);
  const liveData = usePublicLiveData();
  const settings: SiteSettings = liveData?.settings ? { ...stateSettings, ...liveData.settings } : stateSettings;

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);

  // Immediately apply dynamic brand colour variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', settings.brandPrimary || '#0E3B2E');
    root.style.setProperty('--brand-gold', settings.brandGold || '#C99A3B');
    root.style.setProperty('--brand-mountain', settings.brandMountain || '#2D5D7C');
    root.style.setProperty('--brand-ivory', settings.brandIvory || '#F7F5EF');
  }, [settings.brandPrimary, settings.brandGold, settings.brandMountain, settings.brandIvory]);

  // Refresh settings in background when user returns to tab (admin edits show without manual reload)
  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let lastFetch = 0;
    let cancelled = false;
    const refresh = async () => {
      const now = Date.now();
      if (now - lastFetch < 4000) return;
      lastFetch = now;
      try {
        const res = await fetch('/api/public/settings', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data && data.siteName) setSettings(data as SiteSettings);
      } catch {
        // stay with last known settings offline
      }
    };
    const onFocus = () => refresh();
    const onVis = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const value = useMemo<SiteSettingsContextValue>(() => ({
    settings,
    whatsappUrl: (customMessage?: string) => buildWhatsAppUrl({
      whatsapp_enabled: settings.whatsappEnabled,
      whatsapp_country_code: settings.whatsappCountryCode,
      whatsapp_number: settings.whatsappNumber,
      whatsapp_default_message: settings.whatsappDefaultMessage
    }, customMessage)
  }), [settings]);

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function BrandMark({ className = 'h-11 w-11', logoUrl, siteName }: { className?: string; logoUrl?: string; siteName?: string }) {
  if (logoUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imgSrc(logoUrl)} alt={`${siteName || 'SAMEER KASHMIRI TOUR & TRAVELS'} logo`} className={`${className} rounded-xl object-contain`} />;
  }
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="var(--brand-primary, #0E3B2E)" />
      <circle cx="32" cy="32" r="27" stroke="var(--brand-gold, #C99A3B)" strokeWidth="1.2" strokeDasharray="3 2" />
      <path d="M12 45 L24 24 L31 35 L38 19 L53 45 Z" fill="#F7F5EF" fillOpacity="0.95" />
      <path d="M24 24 L28 30 L24 32 L20.5 28.5 Z" fill="#ffffff" />
      <path d="M38 19 L43 27 L38.5 29 L33 26 Z" fill="#ffffff" />
      <path d="M13 48 C22 45.5 42 45.5 51 48" stroke="var(--brand-gold, #C99A3B)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="47" cy="16" r="3" fill="var(--brand-gold, #C99A3B)" />
    </svg>
  );
}
