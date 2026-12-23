'use client';

import { IS_STATIC_SITE, DEFAULT_SITE_NAME } from '@/lib/site-utils';

import { imgSrc, replaceBrandInText } from '@/lib/site-utils';

import React, { createContext, useContext, useEffect, useState, useMemo, useRef } from 'react';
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
  const settings: SiteSettings = useMemo(() => {
    if (!liveData || !liveData.settings) return stateSettings;
    const merged: SiteSettings = { ...stateSettings };
    (Object.keys(liveData.settings) as (keyof SiteSettings)[]).forEach((k) => {
      const v = liveData.settings![k];
      if (v !== undefined && v !== null) (merged as unknown as Record<string, unknown>)[k] = v;
    });
    merged.siteName = String(merged.siteName || '').trim() || stateSettings.siteName;
    return merged;
  }, [liveData, stateSettings]);

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);

  // Immediately apply dynamic brand colour variables on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', settings.brandPrimary || '#0E3B2E');
    root.style.setProperty('--brand-gold', settings.brandGold || '#C99A3B');
    root.style.setProperty('--brand-mountain', settings.brandMountain || '#2D5D7C');
    root.style.setProperty('--brand-ivory', settings.brandIvory || '#FAF5EA');
    const iv = (settings.brandIvory || '#FAF5EA').replace('#', '');
    if (/^[0-9a-fA-F]{6}$/.test(iv)) {
      root.style.setProperty('--brand-ivory-rgb', `${parseInt(iv.slice(0, 2), 16)} ${parseInt(iv.slice(2, 4), 16)} ${parseInt(iv.slice(4, 6), 16)}`);
    }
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

  // On static GitHub Pages, keep browser-tab title and favicon in sync when business name or favicon changes in admin.
  const baseTitleRef = useRef<string>('');
  useEffect(() => {
    if (!IS_STATIC_SITE || typeof document === 'undefined') return;
    const name = String(settings.siteName || '').trim();
    if (name) {
      if (!baseTitleRef.current) baseTitleRef.current = document.title || '';
      const initialName = initialSettings.siteName || DEFAULT_SITE_NAME;
      const base = baseTitleRef.current;
      const nextTitle = replaceBrandInText(base, name).split(initialName).join(name);
      if (nextTitle !== document.title) document.title = nextTitle;
    }
    const fav = String(settings.faviconUrl || '').trim();
    if (fav) {
      document.querySelectorAll('link[rel~="icon"]').forEach((el) => el.setAttribute('href', imgSrc(fav)));
    }
  }, [settings.siteName, settings.faviconUrl, initialSettings.siteName]);

  const value = useMemo<SiteSettingsContextValue>(() => ({
    settings,
    whatsappUrl: (customMessage?: string) => buildWhatsAppUrl({
      whatsapp_enabled: settings.whatsappEnabled,
      whatsapp_country_code: settings.whatsappCountryCode,
      whatsapp_number: settings.whatsappNumber,
      whatsapp_default_message: replaceBrandInText(settings.whatsappDefaultMessage, settings.siteName)
    }, customMessage)
  }), [settings]);

  return <SiteSettingsContext.Provider value={value}>{children}</SiteSettingsContext.Provider>;
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

export function BrandMark({ className = 'h-11 w-11', logoUrl, siteName }: { className?: string; logoUrl?: string; siteName?: string }) {
  const src = (logoUrl && logoUrl.trim()) || '/images/logo-talib-main.png';
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={imgSrc(src)} alt={`${siteName || DEFAULT_SITE_NAME} logo`} className={`${className} shrink-0 rounded-xl object-contain`} />;
}
