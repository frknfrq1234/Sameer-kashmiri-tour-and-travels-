import clsx, { type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatINR(value: number | string | null | undefined): string {
  const num = typeof value === 'string' ? Number(value) : value;
  if (num === null || num === undefined || Number.isNaN(num)) return 'On request';
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

export function parseArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    const t = raw.trim();
    if (!t) return [];
    try {
      const parsed = JSON.parse(t);
      if (Array.isArray(parsed)) return parsed.map((x) => String(x).trim()).filter(Boolean);
    } catch {
      return t
        .split(/[\n,]+/)
        .map((x) => x.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function parseJson<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === 'object') return raw as T;
  if (typeof raw !== 'string' || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface WhatsAppSettingsLike {
  whatsapp_enabled?: string | boolean | number;
  whatsapp_country_code?: string;
  whatsapp_number?: string;
  whatsapp_default_message?: string;
}

export function getWhatsAppNumberDigits(settings: WhatsAppSettingsLike): string {
  const cc = String(settings.whatsapp_country_code || '91').replace(/\D/g, '');
  let num = String(settings.whatsapp_number || '').replace(/\D/g, '');
  if (!num) return '';
  if (cc && num.startsWith(cc) && num.length >= cc.length + 9) {
    num = num.slice(cc.length);
  }
  if (num.length > 10 && num.startsWith('0')) num = num.replace(/^0+/, '');
  return cc + num;
}

export function buildWhatsAppUrl(settings: WhatsAppSettingsLike, customMessage?: string): string {
  const enabled = settings.whatsapp_enabled === true || settings.whatsapp_enabled === 1 || settings.whatsapp_enabled === 'true';
  if (!enabled) return '';
  const digits = getWhatsAppNumberDigits(settings);
  if (digits.length < 7) return '';
  const text = (customMessage && customMessage.trim()) || settings.whatsapp_default_message || 'Assalam-o-Alaikum! I would like to enquire about Kashmir tour packages.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function buildPhoneTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

export function formatDateReadable(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value.length <= 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function todayPlus(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface HeroSlide {
  id: string;
  image: string;
  location: string;
  caption: string;
}

export interface SiteSettings {
  siteName: string;
  companyShort: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  brandPrimary: string;
  brandGold: string;
  brandMountain: string;
  brandIvory: string;
  homepageHeading: string;
  homepageDescription: string;
  heroKicker: string;
  heroSlides: HeroSlide[];
  contactPhone: string;
  contactEmail: string;
  businessAddress: string;
  mapsEmbedUrl: string;
  mapsLink: string;
  businessHours: string;
  whatsappCountryCode: string;
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  whatsappEnabled: boolean;
  socialFacebook: string;
  socialInstagram: string;
  socialYoutube: string;
  socialTwitter: string;
  socialLinkedin: string;
  socialPinterest: string;
  statsTravellers: string;
  statsRating: string;
  statsExperience: string;
  statsSupport: string;
  offerBadge: string;
  offerTitle: string;
  offerText: string;
  offerNote: string;
  offerImage: string;
  introHeading: string;
  introText: string;
  ctaTitle: string;
  ctaText: string;
  footerAbout: string;
  footerNote: string;
  transportIntro: string;
  hotelsIntro: string;
  aboutIntro: string;
  aboutMission: string;
  aboutVision: string;
  aboutTrust: string[];
  aboutCommitment: string;
  aboutExpertise: string;
  aboutImage1: string;
  aboutImage2: string;
  privacyPolicy: string;
  termsContent: string;
}


/** Returns trimmed URL only when it is a safe http:// or https:// link; otherwise empty string. */
export function safeWebUrl(url?: string | null): string {
  const v = String(url || '').trim();
  return /^https?:\/\//i.test(v) ? v : '';
}

export const IS_STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === 'true';

export const DEFAULT_SITE_NAME = 'Talib Tours and Travels';
export const DEFAULT_COMPANY_SHORT = 'Talib Tours and Travels';
export const LEGACY_SITE_NAMES = ['SAMEER KASHMIRI TOUR & TRAVELS', 'Sameer Kashmiri Tour & Travels', 'TALIB TOURS AND TRAVELS'];

/** Swaps the built-in brand names inside editable text blocks (footer about, intro, policies, WhatsApp greeting)
 * so changing the Business Name in Site Settings updates the name across those sentences too. */
export function replaceBrandInText(text: string, siteName: string): string {
  const cleanName = String(siteName || '').trim() || DEFAULT_SITE_NAME;
  const raw = String(text || '');
  if (!raw) return raw;
  const out = [DEFAULT_SITE_NAME, DEFAULT_COMPANY_SHORT, ...LEGACY_SITE_NAMES].reduce((acc, name) => acc.split(name).join(cleanName), raw);
  return out;
}

import BUNDLED_SLUGS from './pages-bundled-slugs.json';

/** Link target for packages/destinations/blog on static GitHub Pages:
 * slugs pre-rendered at build time keep their clean SEO URL; items added later
 * via the Supabase dashboard use the universal /.../view/?slug=... page. */
export function packageDetailHref(slug: string): string {
  const s = String(slug || '').trim();
  if (IS_STATIC_SITE && s && !(BUNDLED_SLUGS.packages as string[]).includes(s)) {
    return `/package/view/?slug=${encodeURIComponent(s)}`;
  }
  return `/package/${encodeURIComponent(s)}`;
}

export function blogDetailHref(slug: string): string {
  const s = String(slug || '').trim();
  if (IS_STATIC_SITE && s && !((BUNDLED_SLUGS as { blog?: string[] }).blog || []).includes(s)) {
    return `/blog/view/?slug=${encodeURIComponent(s)}`;
  }
  return `/blog/${encodeURIComponent(s)}`;
}

export function destinationDetailHref(slug: string): string {
  const s = String(slug || '').trim();
  if (IS_STATIC_SITE && s && !(BUNDLED_SLUGS.destinations as string[]).includes(s)) {
    return `/destination/view/?slug=${encodeURIComponent(s)}`;
  }
  return `/destination/${encodeURIComponent(s)}`;
}

/** Prefixes internal root-relative image paths with basePath when exported under a subpath (GitHub Pages). */
export function imgSrc(src?: string | null): string {
  const val = String(src || '');
  const base = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
  if (!base || !val.startsWith('/') || val.startsWith('//')) return val;
  if (val === base || val.startsWith(base + '/')) return val;
  return base + val;
}
