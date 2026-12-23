import { getDb, getAllSettings, queryAll, queryOne } from './db';
import { parseArray, parseJson, type HeroSlide, type SiteSettings } from './site-utils';
export type { SiteSettings, HeroSlide } from './site-utils';
import type { ItineraryDay } from './seed-packages';
import type { BlogSection } from './seed-blog';

export const CATEGORIES = [
  'Kashmir family packages',
  'Honeymoon packages',
  'Luxury Kashmir tours',
  'Budget-friendly tours',
  'Adventure tours',
  'Group tours',
  'Customized tours',
  'Weekend packages'
] as const;

export function getPublicSettings(): SiteSettings {
  const s = getAllSettings();
  let heroSlides = parseJson<HeroSlide[]>(s.hero_slides, []);
  if (!Array.isArray(heroSlides)) heroSlides = [];
  return {
    siteName: s.site_name || 'Talib Tours and Travels',
    companyShort: s.company_short || 'Talib Tours and Travels',
    tagline: s.tagline || 'Discover Kashmir – Paradise on Earth.',
    logoUrl: s.logo_url || '/images/logo-talib-main.png',
    faviconUrl: s.favicon_url || '/images/logo-icon.png',
    brandPrimary: s.brand_primary || '#0E3B2E',
    brandGold: s.brand_gold || '#C99A3B',
    brandMountain: s.brand_mountain || '#2D5D7C',
    brandIvory: s.brand_ivory || '#F7F5EF',
    homepageHeading: s.homepage_heading || 'Experience the Magic of Kashmir',
    homepageDescription: s.homepage_description || 'Your Journey, Our Responsibility.',
    heroKicker: s.hero_kicker || s.tagline || 'Discover Kashmir – Paradise on Earth.',
    heroSlides,
    contactPhone: s.contact_phone || '',
    contactEmail: s.contact_email || '',
    businessAddress: s.business_address || '',
    mapsEmbedUrl: s.maps_embed_url || 'https://www.google.com/maps?q=Dal+Lake,+Srinagar&output=embed',
    mapsLink: s.maps_link || '',
    businessHours: s.business_hours || '',
    whatsappCountryCode: s.whatsapp_country_code || '91',
    whatsappNumber: s.whatsapp_number || '',
    whatsappDefaultMessage: s.whatsapp_default_message || '',
    whatsappEnabled: s.whatsapp_enabled === 'true',
    socialFacebook: s.social_facebook || '',
    socialInstagram: s.social_instagram || '',
    socialYoutube: s.social_youtube || '',
    socialTwitter: s.social_twitter || '',
    socialLinkedin: s.social_linkedin || '',
    socialPinterest: s.social_pinterest || '',
    statsTravellers: s.stats_travellers || '',
    statsRating: s.stats_rating || '',
    statsExperience: s.stats_experience || '',
    statsSupport: s.stats_support || '',
    offerBadge: s.offer_badge || '',
    offerTitle: s.offer_title || '',
    offerText: s.offer_text || '',
    offerNote: s.offer_note || '',
    offerImage: s.offer_image || '/images/hero/dal-sunset.webp',
    introHeading: s.intro_heading || '',
    introText: s.intro_text || '',
    ctaTitle: s.cta_title || '',
    ctaText: s.cta_text || '',
    footerAbout: s.footer_about || '',
    footerNote: s.footer_note || '',
    transportIntro: s.transport_intro || '',
    hotelsIntro: s.hotels_intro || '',
    aboutIntro: s.about_intro || '',
    aboutMission: s.about_mission || '',
    aboutVision: s.about_vision || '',
    aboutTrust: String(s.about_trust || '').split('\n').map((t) => t.trim()).filter(Boolean),
    aboutCommitment: s.about_commitment || '',
    aboutExpertise: s.about_expertise || '',
    aboutImage1: s.about_image1 || '/images/about/chalet-balcony.webp',
    aboutImage2: s.about_image2 || '/images/about/valley-vista.webp',
    privacyPolicy: s.privacy_policy || '',
    termsContent: s.terms_content || ''
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function mapPackage(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    category: String(r.category),
    price: Number(r.price || 0),
    originalPrice: r.original_price ? Number(r.original_price) : null,
    nights: Number(r.nights || 0),
    days: Number(r.days || 0),
    route: String(r.route || ''),
    shortDescription: String(r.short_description || ''),
    description: String(r.description || ''),
    image: String(r.image || '/images/hero/dal-sunset.webp'),
    images: parseArray(r.images).length ? parseArray(r.images) : [String(r.image || '/images/hero/dal-sunset.webp')],
    hotelCategory: String(r.hotel_category || ''),
    hotelInfo: String(r.hotel_info || ''),
    transportDetails: String(r.transport_details || ''),
    meals: String(r.meals || ''),
    itinerary: parseJson<ItineraryDay[]>(r.itinerary, []),
    activities: parseArray(r.activities),
    inclusions: parseArray(r.inclusions),
    exclusions: parseArray(r.exclusions),
    terms: String(r.terms || ''),
    badge: String(r.badge || ''),
    rating: Number(r.rating || 4.8),
    featured: Boolean(r.featured),
    enabled: Boolean(r.enabled)
  };
}
export type TourPackage = ReturnType<typeof mapPackage>;

export function mapDestination(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    region: String(r.region || ''),
    tagline: String(r.tagline || ''),
    shortDescription: String(r.short_description || ''),
    description: String(r.description || ''),
    image: String(r.image || '/images/destinations/srinagar.webp'),
    gallery: parseArray(r.gallery).length ? parseArray(r.gallery) : [String(r.image || '/images/destinations/srinagar.webp')],
    bestTime: String(r.best_time || ''),
    duration: String(r.duration || ''),
    distanceInfo: String(r.distance_info || ''),
    altitude: String(r.altitude || ''),
    attractions: parseArray(r.attractions),
    activities: parseArray(r.activities),
    featured: Boolean(r.featured),
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order || 0)
  };
}
export type Destination = ReturnType<typeof mapDestination>;

export function mapVehicle(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name),
    category: String(r.category || ''),
    description: String(r.description || ''),
    image: String(r.image || '/images/vehicles/sedan.webp'),
    seats: Number(r.seats || 4),
    luggage: Number(r.luggage || 2),
    pricePerDay: Number(r.price_per_day || 0),
    airportPickupPrice: Number(r.airport_pickup_price || 0),
    features: parseArray(r.features),
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order || 0)
  };
}
export type Vehicle = ReturnType<typeof mapVehicle>;

export function mapHotel(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    location: String(r.location || ''),
    category: String(r.category || ''),
    stars: Number(r.stars || 3),
    rating: Number(r.rating || 4.5),
    reviewsCount: Number(r.reviews_count || 0),
    pricePerNight: Number(r.price_per_night || 0),
    roomCategories: parseJson<{ name: string; price: number; occupancy: string }[]>(r.room_categories, []),
    facilities: parseArray(r.facilities),
    images: parseArray(r.images).length ? parseArray(r.images) : ['/images/hotels/room-warm-mountain.webp'],
    description: String(r.description || ''),
    address: String(r.address || ''),
    featured: Boolean(r.featured),
    enabled: Boolean(r.enabled)
  };
}
export type Hotel = ReturnType<typeof mapHotel>;

export function mapTestimonial(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name),
    location: String(r.location || ''),
    rating: Number(r.rating || 5),
    review: String(r.review || ''),
    trip: String(r.trip || ''),
    image: String(r.image || ''),
    enabled: Boolean(r.enabled),
    featured: Boolean(r.featured),
    sortOrder: Number(r.sort_order || 0)
  };
}
export type Testimonial = ReturnType<typeof mapTestimonial>;

export function mapFaq(r: Row) {
  return {
    id: Number(r.id),
    question: String(r.question || ''),
    answer: String(r.answer || ''),
    category: String(r.category || 'General'),
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order || 0)
  };
}
export type Faq = ReturnType<typeof mapFaq>;

export function mapPersonality(r: Row) {
  return {
    id: Number(r.id),
    name: String(r.name || ''),
    era: String(r.era || ''),
    field: String(r.field || ''),
    category: String(r.category || 'Scholar & Thinker'),
    shortSummary: String(r.short_summary || ''),
    biography: parseArray(r.biography),
    achievements: parseArray(r.achievements),
    contribution: parseArray(r.contribution),
    portraitImage: String(r.portrait_image || ''),
    portraitAlt: String(r.portrait_alt || `Artistic AI-generated illustration of ${r.name}`),
    sources: parseJson<{ label: string; url: string }[]>(r.sources, []),
    notesOnSources: String(r.notes_on_sources || ''),
    featured: Boolean(r.featured),
    enabled: Boolean(r.enabled),
    sortOrder: Number(r.sort_order || 0)
  };
}
export type Personality = ReturnType<typeof mapPersonality>;

export function mapBlogPost(r: Row) {
  const tags = parseArray(r.tags);
  return {
    id: Number(r.id),
    title: String(r.title || ''),
    slug: String(r.slug || ''),
    category: String(r.category || 'Travel Stories'),
    excerpt: String(r.excerpt || ''),
    coverImage: String(r.cover_image || '/images/hero/dal-sunset.webp'),
    readMinutes: Number(r.read_minutes || 5),
    publishedDate: String(r.published_date || ''),
    author: String(r.author || 'Talib Tours and Travels'),
    intro: String(r.intro || ''),
    sections: parseJson<BlogSection[]>(r.sections, []),
    tips: parseArray(r.tips),
    faqs: parseJson<{ q: string; a: string }[]>(r.faqs, []),
    tags,
    featured: Boolean(r.featured),
    enabled: Boolean(r.enabled)
  };
}
export type BlogPost = ReturnType<typeof mapBlogPost>;

export function getEnabledPackages() {
  return queryAll<Row>('SELECT * FROM tour_packages WHERE enabled = 1 ORDER BY featured DESC, id ASC').map(mapPackage);
}
export function getPackageBySlug(slug: string) {
  const r = queryOne<Row>('SELECT * FROM tour_packages WHERE slug = ? AND enabled = 1', slug);
  return r ? mapPackage(r) : null;
}
export function getEnabledDestinations() {
  return queryAll<Row>('SELECT * FROM destinations WHERE enabled = 1 ORDER BY sort_order ASC, id ASC').map(mapDestination);
}
export function getDestinationBySlug(slug: string) {
  const r = queryOne<Row>('SELECT * FROM destinations WHERE slug = ? AND enabled = 1', slug);
  return r ? mapDestination(r) : null;
}
export function getEnabledVehicles() {
  return queryAll<Row>('SELECT * FROM vehicles WHERE enabled = 1 ORDER BY sort_order ASC, id ASC').map(mapVehicle);
}
export function getEnabledHotels() {
  return queryAll<Row>('SELECT * FROM hotels WHERE enabled = 1 ORDER BY featured DESC, price_per_night ASC, id ASC').map(mapHotel);
}
export function getEnabledTestimonials() {
  return queryAll<Row>('SELECT * FROM testimonials WHERE enabled = 1 ORDER BY sort_order ASC, id ASC').map(mapTestimonial);
}
export function getEnabledFaqs() {
  return queryAll<Row>('SELECT * FROM faqs WHERE enabled = 1 ORDER BY sort_order ASC, id ASC').map(mapFaq);
}
export function getEnabledPersonalities() {
  return queryAll<Row>('SELECT * FROM personalities WHERE enabled = 1 ORDER BY sort_order ASC, id ASC').map(mapPersonality);
}
export function getEnabledBlogPosts() {
  return queryAll<Row>('SELECT * FROM blog_posts WHERE enabled = 1 ORDER BY published_date DESC, id DESC').map(mapBlogPost);
}
export function getBlogPostBySlug(slug: string) {
  const r = queryOne<Row>('SELECT * FROM blog_posts WHERE slug = ? AND enabled = 1', slug);
  return r ? mapBlogPost(r) : null;
}

export function getSiteOrigin(): string {
  const envUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
  if (envUrl.startsWith('http')) return envUrl;
  return 'https://frknfrq1234.github.io/talib-s-tour-and-travels';
}
