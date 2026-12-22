'use client';

import { useEffect, useState } from 'react';
import {
  HAS_PAGES_LIVE,
  getPublicLiveSnapshot,
  subscribePublicContent,
  type PublicContentPayload
} from '@/lib/pages-live';
import type { TourPackage, Destination, Vehicle, Hotel, Testimonial, Faq, BlogPost } from './catalog-types';

export function usePublicLiveData(): PublicContentPayload | null {
  const [data, setData] = useState<PublicContentPayload | null>(() => (HAS_PAGES_LIVE ? getPublicLiveSnapshot() : null));
  useEffect(() => {
    if (!HAS_PAGES_LIVE) return;
    setData(getPublicLiveSnapshot());
    const unsub = subscribePublicContent(() => setData(getPublicLiveSnapshot()));
    return unsub;
  }, []);
  return HAS_PAGES_LIVE ? data : null;
}

export function useLivePackage(item: TourPackage): TourPackage | null {
  const live = usePublicLiveData();
  const list = live?.packages;
  if (!list || !Array.isArray(list)) return item;
  const found = list.find((p) => p && ((p.slug && item.slug && p.slug === item.slug) || Number(p.id) === Number(item.id)));
  if (!found) return item;
  if (found.enabled === false) return null;
  const images = Array.isArray(found.images) && found.images.length ? found.images : item.images;
  return { ...item, ...found, images, image: found.image || images[0] || item.image, rating: Number(found.rating ?? item.rating ?? 4.8), itinerary: Array.isArray(found.itinerary) ? found.itinerary : (item.itinerary || []), inclusions: Array.isArray(found.inclusions) ? found.inclusions : (item.inclusions || []), exclusions: Array.isArray(found.exclusions) ? found.exclusions : (item.exclusions || []), activities: Array.isArray(found.activities) ? found.activities : (item.activities || []) };
}

export function useLivePackagesList(initial: TourPackage[]): TourPackage[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.packages)) return initial;
  const base = initial && initial.length ? initial : [];
  return live.packages
    .filter((p) => p && p.enabled !== false)
    .map((p) => {
      const fallback = base.find((b) => b.slug === p.slug || Number(b.id) === Number(p.id)) || ({} as Partial<TourPackage>);
      const imgs = Array.isArray(p.images) && p.images.length ? p.images : [p.image || (fallback as { image?: string }).image || '/images/hero/dal-sunset.webp'];
      return { ...fallback, ...p, images: imgs, image: p.image || imgs[0], rating: Number(p.rating ?? 4.8), itinerary: Array.isArray(p.itinerary) ? p.itinerary : [], inclusions: Array.isArray(p.inclusions) ? p.inclusions : [], exclusions: Array.isArray(p.exclusions) ? p.exclusions : [], activities: Array.isArray(p.activities) ? p.activities : [] } as TourPackage;
    })
    .sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}

export function useLiveDestination(item: Destination): Destination | null {
  const live = usePublicLiveData();
  const list = live?.destinations;
  if (!list || !Array.isArray(list)) return item;
  const found = list.find((d) => d && ((d.slug && item.slug && d.slug === item.slug) || Number(d.id) === Number(item.id)));
  if (!found) return item;
  if (found.enabled === false) return null;
  return { ...item, ...found, gallery: Array.isArray(found.gallery) ? found.gallery : (item.gallery || []), attractions: Array.isArray(found.attractions) ? found.attractions : (item.attractions || []), activities: Array.isArray(found.activities) ? found.activities : (item.activities || []), image: found.image || (found.gallery && found.gallery[0]) || item.image };
}

export function useLiveDestinationsList(initial: Destination[]): Destination[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.destinations)) return initial;
  const base = initial || [];
  return live.destinations
    .filter((d) => d && d.enabled !== false)
    .map((d) => {
      const fallback = base.find((b) => b.slug === d.slug || Number(b.id) === Number(d.id));
      const img = d.image || (d.gallery && d.gallery[0]) || (fallback && fallback.image) || '/images/destinations/srinagar.webp';
      return { ...(fallback || ({} as Partial<Destination>)), ...d, image: img, gallery: Array.isArray(d.gallery) ? d.gallery : [img], attractions: Array.isArray(d.attractions) ? d.attractions : [], activities: Array.isArray(d.activities) ? d.activities : [] } as Destination;
    })
    .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
}

export function useLiveHotelsList(initial: Hotel[]): Hotel[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.hotels)) return initial;
  return live.hotels
    .filter((h) => h && h.enabled !== false)
    .map((h) => ({ ...(initial.find((x) => x.slug === h.slug || Number(x.id) === Number(h.id)) || {} as Partial<Hotel>), ...h, name: (h.name && h.name.indexOf('Sample Listing') !== -1 ? h.name : (h.name ? h.name + ' (Sample Listing)' : 'Hotel (Sample Listing)')), rating: Number(h.rating || 0), reviewsCount: Number(h.reviewsCount || 0), stars: Number(h.stars || 3), pricePerNight: Number(h.pricePerNight || 0), images: Array.isArray(h.images) && h.images.length ? h.images : ['/images/hotels/room-warm-mountain.webp'], facilities: Array.isArray(h.facilities) ? h.facilities : [], roomCategories: Array.isArray(h.roomCategories) ? h.roomCategories : [] }));
}

export function useLiveVehiclesList(initial: Vehicle[]): Vehicle[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.vehicles)) return initial;
  return live.vehicles
    .filter((v) => v && v.enabled !== false)
    .map((v) => ({ ...(initial.find((x) => x.id === v.id) || {} as Partial<Vehicle>), ...v, image: v.image || '/images/vehicles/sedan.webp', seats: Number(v.seats || 4), luggage: Number(v.luggage || 2), pricePerDay: Number(v.pricePerDay || 0), airportPickupPrice: Number(v.airportPickupPrice || 0), features: Array.isArray(v.features) ? v.features : [] } as Vehicle));
}

export function normalizeLiveTestimonial(t: Partial<Testimonial>, fallback?: Partial<Testimonial>): Testimonial {
  const f = fallback || {};
  return {
    id: Number(t.id ?? f.id ?? 0),
    name: String(t.name || f.name || 'Guest'),
    location: String(t.location ?? f.location ?? ''),
    rating: Math.max(1, Math.min(5, Number(t.rating ?? f.rating ?? 5) || 5)),
    review: String(t.review || f.review || ''),
    trip: String(t.trip ?? f.trip ?? ''),
    image: String(t.image ?? f.image ?? ''),
    enabled: t.enabled !== false,
    featured: t.featured !== undefined ? !!t.featured : !!f.featured,
    sortOrder: Number(t.sortOrder ?? f.sortOrder ?? 0)
  };
}

export function normalizeLiveFaq(fq: Partial<Faq>, fallback?: Partial<Faq>): Faq {
  const f = fallback || {};
  return {
    id: Number(fq.id ?? f.id ?? 0),
    question: String(fq.question || f.question || ''),
    answer: String(fq.answer || f.answer || ''),
    category: String(fq.category || f.category || 'General'),
    enabled: fq.enabled !== false,
    sortOrder: Number(fq.sortOrder ?? f.sortOrder ?? 0)
  };
}

export function normalizeLiveBlogPost(p: Partial<BlogPost>, fallback?: Partial<BlogPost>): BlogPost {
  const f = fallback || {};
  const slug = String(p.slug || f.slug || '');
  const sections = (Array.isArray(p.sections) ? p.sections : Array.isArray(f.sections) ? f.sections! : [])
    .filter((s) => s && typeof s === 'object')
    .map((s) => ({
      heading: String(s.heading || ''),
      paragraphs: Array.isArray(s.paragraphs) ? s.paragraphs.map((x) => String(x || '')).filter(Boolean) : String((s as { paragraphs?: unknown }).paragraphs || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean),
      image: String(s.image || ''),
      imageAlt: String(s.imageAlt || '')
    }))
    .filter((s) => s.heading || s.paragraphs.length);
  return {
    id: Number(p.id ?? f.id ?? 0),
    title: String(p.title || f.title || 'Kashmir Travel Story'),
    slug,
    category: String(p.category || f.category || 'Travel Stories'),
    excerpt: String(p.excerpt ?? f.excerpt ?? ''),
    coverImage: String(p.coverImage || f.coverImage || '/images/hero/dal-sunset.webp'),
    readMinutes: Math.max(1, Number(p.readMinutes ?? f.readMinutes ?? 5) || 5),
    publishedDate: String(p.publishedDate || f.publishedDate || ''),
    author: String(p.author || f.author || 'Sameer Kashmiri Tour & Travels'),
    intro: String(p.intro ?? f.intro ?? ''),
    sections,
    tips: Array.isArray(p.tips) ? p.tips.map((x) => String(x || '')).filter(Boolean) : (Array.isArray(f.tips) ? f.tips : []),
    faqs: (Array.isArray(p.faqs) ? p.faqs : Array.isArray(f.faqs) ? f.faqs! : []).filter((x) => x && typeof x === 'object').map((x) => ({ q: String(x.q || ''), a: String(x.a || '') })).filter((x) => x.q || x.a),
    tags: Array.isArray(p.tags) ? p.tags.map((x) => String(x || '')).filter(Boolean) : (Array.isArray(f.tags) ? f.tags : []),
    featured: p.featured !== undefined ? !!p.featured : !!f.featured,
    enabled: p.enabled !== false
  };
}

export function useLiveTestimonialsList(initial: Testimonial[]): Testimonial[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.testimonials)) return initial;
  return live.testimonials
    .filter((t) => t && t.enabled !== false && (t.review || t.name))
    .map((t) => {
      const f = (initial || []).find((x) => Number(x.id) === Number(t.id)) || {};
      return normalizeLiveTestimonial({ ...t, enabled: true }, f);
    })
    .sort((a, b) => (Number(a.sortOrder || 0) - Number(b.sortOrder || 0)) || (Number(a.id) - Number(b.id)));
}

export function useLiveFaqsList(initial: Faq[]): Faq[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.faqs)) return initial;
  return live.faqs
    .filter((f) => f && f.enabled !== false && f.question)
    .map((f) => {
      const fb = (initial || []).find((x) => Number(x.id) === Number(f.id)) || {};
      return normalizeLiveFaq({ ...f, enabled: true }, fb);
    })
    .sort((a, b) => (Number(a.sortOrder || 0) - Number(b.sortOrder || 0)) || (Number(a.id) - Number(b.id)));
}

export function useLiveBlogPostsList(initial: BlogPost[]): BlogPost[] {
  const live = usePublicLiveData();
  if (!live || !Array.isArray(live.blogPosts)) return initial;
  return live.blogPosts
    .filter((p) => p && p.enabled !== false && p.title)
    .map((p) => {
      const fb = (initial || []).find((x) => x.slug === p.slug || Number(x.id) === Number(p.id));
      return normalizeLiveBlogPost(p, fb);
    })
    .sort((a, b) => String(b.publishedDate || '').localeCompare(String(a.publishedDate || '')) || Number(b.id) - Number(a.id));
}

export function useLiveBlogPost(initialPost: BlogPost | null): BlogPost | null {
  const live = usePublicLiveData();
  if (!initialPost) return null;
  if (!live || !Array.isArray(live.blogPosts)) return initialPost;
  const found = live.blogPosts.find((p) => p && ((p.slug && initialPost.slug && p.slug === initialPost.slug) || Number(p.id) === Number(initialPost.id)));
  if (!found) return initialPost;
  if (found.enabled === false) return null;
  return normalizeLiveBlogPost(found, initialPost);
}
