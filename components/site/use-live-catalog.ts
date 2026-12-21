'use client';

import { IS_STATIC_SITE } from '@/lib/site-utils';

import { useEffect, useState } from 'react';
import type { TourPackage, Destination, Vehicle, Hotel, Testimonial, Faq, Personality } from './catalog-types';

export interface LiveCatalogData {
  packages: TourPackage[];
  destinations: Destination[];
  vehicles: Vehicle[];
  hotels: Hotel[];
  testimonials: Testimonial[];
  faqs: Faq[];
  personalities: Personality[];
}

export function useLiveCatalog(initial: LiveCatalogData) {
  const [data, setData] = useState<LiveCatalogData>(initial);

  useEffect(() => {
    setData((prev) => ({
      packages: initial.packages || prev.packages,
      destinations: initial.destinations || prev.destinations,
      vehicles: initial.vehicles || prev.vehicles,
      hotels: initial.hotels || prev.hotels,
      testimonials: initial.testimonials || prev.testimonials,
      faqs: initial.faqs || prev.faqs,
      personalities: initial.personalities || prev.personalities
    }));
  }, [
    initial.packages, initial.destinations, initial.vehicles,
    initial.hotels, initial.testimonials, initial.faqs, initial.personalities
  ]);

  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let cancelled = false;
    let last = 0;
    const load = async () => {
      const now = Date.now();
      if (now - last < 3500) return;
      last = now;
      try {
        const res = await fetch('/api/public/catalog', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (!cancelled && json && json.ok) {
          setData((prev) => ({ ...prev, ...json }));
        }
      } catch {
        // fallback to server-rendered props
      }
    };
    load();
    const onFocus = () => load();
    window.addEventListener('focus', onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return data;
}
