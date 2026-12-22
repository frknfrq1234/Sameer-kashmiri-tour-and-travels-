import { IS_STATIC_SITE, type SiteSettings } from './site-utils';
import type { TourPackage, Destination, Vehicle, Hotel, Testimonial, Faq, BlogPost } from './queries';

/**
 * Live content overlay for the STATIC GitHub Pages export only.
 * GitHub Pages serves static HTML/JS, so the public pages fetch published site content
 * from Supabase (public Row Level Security allows reading site content to everyone).
 *
 * Never enabled on the Node server (IS_STATIC_SITE is only 'true' in scripts/build-github-pages.mjs).
 * Legends of Kashmir personalities are intentionally NOT part of this live overlay so
 * the fixed 10 historical figures and verbatim disclaimer are never altered.
 */
export const SUPABASE_PUBLIC_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
export const SUPABASE_PUBLIC_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
export const HAS_PAGES_LIVE = IS_STATIC_SITE && Boolean(SUPABASE_PUBLIC_URL && SUPABASE_PUBLIC_ANON_KEY);

export interface PublicContentPayload {
  settings?: SiteSettings;
  packages?: TourPackage[];
  destinations?: Destination[];
  vehicles?: Vehicle[];
  hotels?: Hotel[];
  testimonials?: Testimonial[];
  faqs?: Faq[];
  blogPosts?: BlogPost[];
}

let currentData: PublicContentPayload | null = null;
const listeners = new Set<() => void>();
let inflight: Promise<void> | null = null;
let pollTimer: ReturnType<typeof setInterval> | null = null;
let lastLoadAt = 0;

function publicHeaders(): Record<string, string> {
  const h: Record<string, string> = { apikey: SUPABASE_PUBLIC_ANON_KEY };
  // Legacy `anon` keys are JWTs; new `sb_publishable_` keys are plain strings used via `apikey` header only.
  if (SUPABASE_PUBLIC_ANON_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPABASE_PUBLIC_ANON_KEY}`;
  return h;
}

export function getPublicLiveSnapshot(): PublicContentPayload | null {
  return currentData;
}

export function loadPublicContent(minIntervalMs = 3000): Promise<void> {
  if (!HAS_PAGES_LIVE) return Promise.resolve();
  if (inflight) return inflight;
  const now = Date.now();
  if (now - lastLoadAt < minIntervalMs) return Promise.resolve();
  lastLoadAt = now;
  inflight = (async () => {
    try {
      const res = await fetch(`${SUPABASE_PUBLIC_URL}/rest/v1/skt_content?id=eq.1&select=data`, {
        cache: 'no-store',
        headers: publicHeaders()
      });
      if (!res.ok) return;
      const rows = await res.json();
      const data = Array.isArray(rows) && rows[0] && typeof rows[0].data === 'object' ? (rows[0].data as PublicContentPayload) : null;
      if (data) {
        currentData = data;
        listeners.forEach((fn) => {
          try { fn(); } catch { /* ignore listener error */ }
        });
      }
    } catch {
      // Keep bundled static content on screen if offline or Supabase is paused.
    } finally {
      inflight = null;
    }
  })();
  return inflight;
}

export function subscribePublicContent(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== 'undefined') {
    loadPublicContent(0);
    pollTimer = setInterval(() => loadPublicContent(0), 15000);
    document.addEventListener('visibilitychange', onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (pollTimer) clearInterval(pollTimer);
      pollTimer = null;
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisible);
    }
  };
}

function onVisible() {
  if (document.visibilityState === 'visible') loadPublicContent(5000);
}

export interface PagesEnquiryInput {
  kind: 'booking' | 'contact';
  name: string;
  phone: string;
  email?: string;
  package_name?: string;
  destination?: string;
  arrival_date?: string;
  departure_date?: string;
  adults?: number;
  children?: number;
  hotel_category?: string;
  message?: string;
}

/** Saves a visitor enquiry into Supabase (RLS lets anyone submit, only admin can read). */
export async function submitPagesEnquiry(input: PagesEnquiryInput): Promise<boolean> {
  if (!HAS_PAGES_LIVE) return false;
  const clean = (s: string | undefined, max = 400) => String(s || '').trim().slice(0, max);
  const body = {
    kind: input.kind === 'contact' ? 'contact' : 'booking',
    name: clean(input.name, 200),
    phone: clean(input.phone, 40),
    email: clean(input.email, 200),
    package_name: clean(input.package_name, 300),
    destination: clean(input.destination, 200),
    arrival_date: clean(input.arrival_date, 40),
    departure_date: clean(input.departure_date, 40),
    adults: Math.max(1, Math.min(100, Number(input.adults || 2) || 2)),
    children: Math.max(0, Math.min(50, Number(input.children || 0) || 0)),
    hotel_category: clean(input.hotel_category, 100),
    message: clean(input.message, 4000),
    status: 'new'
  };
  if (!body.name || !body.phone) return false;
  try {
    const res = await fetch(`${SUPABASE_PUBLIC_URL}/rest/v1/skt_enquiries`, {
      method: 'POST',
      headers: { ...publicHeaders(), 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(body)
    });
    return res.ok;
  } catch {
    return false;
  }
}
