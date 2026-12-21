import { createCrudHandlers } from './admin-crud';
import {
  packageSchema, destinationSchema, vehicleSchema, hotelSchema,
  testimonialSchema, faqSchema, personalitySchema, blogPostSchema
} from './validation';
import {
  mapPackage, mapDestination, mapVehicle, mapHotel,
  mapTestimonial, mapFaq, mapPersonality, mapBlogPost
} from './queries';

export const packagesCrud = createCrudHandlers({
  table: 'tour_packages',
  orderBy: 'featured DESC, id ASC',
  entityLabel: 'package',
  schema: packageSchema,
  readPerm: 'catalog:read',
  writePerm: 'catalog:write',
  deletePerm: 'catalog:delete',
  mapRow: mapPackage,
  hasUpdatedAt: true,
  getName: (v) => v.name,
  toDb: (p) => ({
    name: p.name, slug: p.slug, category: p.category, price: p.price, original_price: p.originalPrice ?? null,
    nights: p.nights, days: p.days, route: p.route, short_description: p.shortDescription, description: p.description,
    image: p.image, images: JSON.stringify(p.images), hotel_category: p.hotelCategory, hotel_info: p.hotelInfo,
    transport_details: p.transportDetails, meals: p.meals, itinerary: JSON.stringify(p.itinerary),
    activities: JSON.stringify(p.activities), inclusions: JSON.stringify(p.inclusions), exclusions: JSON.stringify(p.exclusions),
    terms: p.terms, badge: p.badge, rating: p.rating, featured: p.featured ? 1 : 0, enabled: p.enabled ? 1 : 0
  })
});

export const destinationsCrud = createCrudHandlers({
  table: 'destinations',
  orderBy: 'sort_order ASC, id ASC',
  entityLabel: 'destination',
  schema: destinationSchema,
  readPerm: 'catalog:read',
  writePerm: 'catalog:write',
  deletePerm: 'catalog:delete',
  mapRow: mapDestination,
  hasUpdatedAt: true,
  getName: (v) => v.name,
  toDb: (d) => ({
    name: d.name, slug: d.slug, region: d.region, tagline: d.tagline, short_description: d.shortDescription,
    description: d.description, image: d.image, gallery: JSON.stringify(d.gallery), best_time: d.bestTime,
    duration: d.duration, distance_info: d.distanceInfo, altitude: d.altitude, attractions: JSON.stringify(d.attractions),
    activities: JSON.stringify(d.activities), featured: d.featured ? 1 : 0, enabled: d.enabled ? 1 : 0, sort_order: d.sortOrder
  })
});

export const vehiclesCrud = createCrudHandlers({
  table: 'vehicles',
  orderBy: 'sort_order ASC, id ASC',
  entityLabel: 'vehicle',
  schema: vehicleSchema,
  readPerm: 'catalog:read',
  writePerm: 'catalog:write',
  deletePerm: 'catalog:delete',
  mapRow: mapVehicle,
  hasUpdatedAt: true,
  getName: (v) => v.name,
  toDb: (v) => ({
    name: v.name, category: v.category, description: v.description, image: v.image, seats: v.seats, luggage: v.luggage,
    price_per_day: v.pricePerDay, airport_pickup_price: v.airportPickupPrice, features: JSON.stringify(v.features),
    enabled: v.enabled ? 1 : 0, sort_order: v.sortOrder
  })
});

export const hotelsCrud = createCrudHandlers({
  table: 'hotels',
  orderBy: 'featured DESC, id ASC',
  entityLabel: 'hotel',
  schema: hotelSchema,
  readPerm: 'catalog:read',
  writePerm: 'catalog:write',
  deletePerm: 'catalog:delete',
  mapRow: mapHotel,
  hasUpdatedAt: true,
  getName: (v) => v.name,
  toDb: (h) => ({
    name: h.name, slug: h.slug, location: h.location, category: h.category, stars: h.stars, rating: h.rating,
    reviews_count: h.reviewsCount, price_per_night: h.pricePerNight, room_categories: JSON.stringify(h.roomCategories),
    facilities: JSON.stringify(h.facilities), images: JSON.stringify(h.images), description: h.description,
    address: h.address, featured: h.featured ? 1 : 0, enabled: h.enabled ? 1 : 0
  })
});

export const testimonialsCrud = createCrudHandlers({
  table: 'testimonials',
  orderBy: 'sort_order ASC, id ASC',
  entityLabel: 'testimonial',
  schema: testimonialSchema,
  readPerm: 'content:write',
  writePerm: 'content:write',
  deletePerm: 'content:write',
  mapRow: mapTestimonial,
  hasUpdatedAt: false,
  getName: (v) => v.name,
  toDb: (t) => ({
    name: t.name, location: t.location, rating: t.rating, review: t.review, trip: t.trip, image: t.image,
    enabled: t.enabled ? 1 : 0, featured: t.featured ? 1 : 0, sort_order: t.sortOrder
  })
});

export const faqsCrud = createCrudHandlers({
  table: 'faqs',
  orderBy: 'sort_order ASC, id ASC',
  entityLabel: 'faq',
  schema: faqSchema,
  readPerm: 'content:write',
  writePerm: 'content:write',
  deletePerm: 'content:write',
  mapRow: mapFaq,
  hasUpdatedAt: false,
  getName: (v) => v.question,
  toDb: (f) => ({
    question: f.question, answer: f.answer, category: f.category, enabled: f.enabled ? 1 : 0, sort_order: f.sortOrder
  })
});

export const personalitiesCrud = createCrudHandlers({
  table: 'personalities',
  orderBy: 'sort_order ASC, id ASC',
  entityLabel: 'personality',
  schema: personalitySchema,
  readPerm: 'content:write',
  writePerm: 'content:write',
  deletePerm: 'content:write',
  mapRow: mapPersonality,
  hasUpdatedAt: false,
  getName: (v) => v.name,
  toDb: (p) => ({
    name: p.name, era: p.era, field: p.field, category: p.category, short_summary: p.shortSummary,
    biography: JSON.stringify(p.biography), achievements: JSON.stringify(p.achievements), contribution: JSON.stringify(p.contribution),
    portrait_image: p.portraitImage, portrait_alt: p.portraitAlt, sources: JSON.stringify(p.sources),
    notes_on_sources: p.notesOnSources, featured: p.featured ? 1 : 0, enabled: p.enabled ? 1 : 0, sort_order: p.sortOrder
  })
});

export const blogCrud = createCrudHandlers({
  table: 'blog_posts',
  orderBy: 'published_date DESC, id DESC',
  entityLabel: 'blog_post',
  schema: blogPostSchema,
  readPerm: 'content:write',
  writePerm: 'content:write',
  deletePerm: 'content:write',
  mapRow: mapBlogPost,
  hasUpdatedAt: true,
  getName: (v) => v.title,
  toDb: (b) => ({
    title: b.title, slug: b.slug, category: b.category, excerpt: b.excerpt, cover_image: b.coverImage,
    read_minutes: b.readMinutes, published_date: b.publishedDate, author: b.author, intro: b.intro,
    sections: JSON.stringify(b.sections), tips: JSON.stringify(b.tips), faqs: JSON.stringify(b.faqs), tags: JSON.stringify(b.tags),
    featured: b.featured ? 1 : 0, enabled: b.enabled ? 1 : 0
  })
});
