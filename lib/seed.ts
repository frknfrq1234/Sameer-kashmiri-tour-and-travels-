import type { DatabaseSync } from 'node:sqlite';
import { SEED_DESTINATIONS } from './seed-destinations';
import { SEED_PACKAGES } from './seed-packages';
import {
  SEED_VEHICLES,
  SEED_HOTELS,
  SEED_TESTIMONIALS,
  SEED_FAQS,
  DEFAULT_SETTINGS
} from './seed-others';
import { seedPersonalities } from './seed-personalities';
import { seedBlogPosts } from './seed-blog';

export function seedDatabase(db: DatabaseSync) {
  const insertPackage = db.prepare(`
    INSERT INTO tour_packages (
      name, slug, category, price, original_price, nights, days, route, short_description, description,
      image, images, hotel_category, hotel_info, transport_details, meals, itinerary, activities,
      inclusions, exclusions, terms, badge, rating, featured, enabled
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const p of SEED_PACKAGES) {
    if (p.itinerary.length !== p.days) {
      throw new Error(`Seed package ${p.slug} has ${p.itinerary.length} itinerary days but days=${p.days}`);
    }
    if (p.days !== p.nights + 1) {
      throw new Error(`Seed package ${p.slug} days/nights mismatch (${p.days}d/${p.nights}n)`);
    }
    insertPackage.run(
      p.name,
      p.slug,
      p.category,
      p.price,
      p.originalPrice ?? null,
      p.nights,
      p.days,
      p.route,
      p.shortDescription,
      p.description,
      p.image,
      JSON.stringify(p.images),
      p.hotelCategory,
      p.hotelInfo,
      p.transportDetails,
      p.meals,
      JSON.stringify(p.itinerary),
      JSON.stringify(p.activities),
      JSON.stringify(p.inclusions),
      JSON.stringify(p.exclusions),
      p.terms,
      p.badge,
      p.rating,
      p.featured ? 1 : 0
    );
  }

  const insertDest = db.prepare(`
    INSERT INTO destinations (
      name, slug, region, tagline, short_description, description, image, gallery, best_time, duration,
      distance_info, altitude, attractions, activities, featured, enabled, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  for (const d of SEED_DESTINATIONS) {
    insertDest.run(
      d.name,
      d.slug,
      d.region,
      d.tagline,
      d.shortDescription,
      d.description,
      d.image,
      JSON.stringify(d.gallery),
      d.bestTime,
      d.duration,
      d.distanceInfo,
      d.altitude,
      JSON.stringify(d.attractions),
      JSON.stringify(d.activities),
      d.featured ? 1 : 0,
      d.sortOrder
    );
  }

  const insertVehicle = db.prepare(`
    INSERT INTO vehicles (name, category, description, image, seats, luggage, price_per_day, airport_pickup_price, features, enabled, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);
  for (const v of SEED_VEHICLES) {
    insertVehicle.run(v.name, v.category, v.description, v.image, v.seats, v.luggage, v.pricePerDay, v.airportPickupPrice, JSON.stringify(v.features), v.sortOrder);
  }

  const insertHotel = db.prepare(`
    INSERT INTO hotels (name, slug, location, category, stars, rating, reviews_count, price_per_night, room_categories, facilities, images, description, address, featured, enabled)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const h of SEED_HOTELS) {
    insertHotel.run(h.name, h.slug, h.location, h.category, h.stars, h.rating, h.reviewsCount, h.pricePerNight, JSON.stringify(h.roomCategories), JSON.stringify(h.facilities), JSON.stringify(h.images), h.description, h.address, h.featured ? 1 : 0);
  }

  const insertTestimonial = db.prepare(`
    INSERT INTO testimonials (name, location, rating, review, trip, image, enabled, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, 1, 1, ?)
  `);
  SEED_TESTIMONIALS.forEach((t, i) => {
    insertTestimonial.run(t.name, t.location, t.rating, t.review, t.trip, t.image, i + 1);
  });

  const insertFaq = db.prepare('INSERT INTO faqs (question, answer, category, enabled, sort_order) VALUES (?, ?, ?, 1, ?)');
  for (const f of SEED_FAQS) insertFaq.run(f.question, f.answer, f.category, f.sortOrder);

  const insertSetting = db.prepare('INSERT INTO website_settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) insertSetting.run(k, v);

  // Initial Media library entries pointing to curated local photography
  const insertMedia = db.prepare(`
    INSERT INTO media (title, url, category, alt, mime, size, source) VALUES (?, ?, ?, ?, 'image/webp', 0, 'curated')
  `);
  const mediaMap = new Map<string, { title: string; category: string; alt: string }>();
  for (const s of [
    ['hero/dal-sunset.webp', 'Dal Lake Golden Sunset', 'Shikaras silhouetted against sunset on Dal Lake'],
    ['hero/gulmarg-gondola.webp', 'Gulmarg Gondola Over Snow Slopes', 'Red Gulmarg Gondola cabin soaring over snow-covered mountains'],
    ['hero/dal-shikaras.webp', 'Shikaras on Dal Lake', 'Traditional shikara boats gliding on Dal Lake beneath clouds'],
    ['hero/pahalgam-valley.webp', 'Pahalgam Valley and Lidder River', 'Lush pine slopes and Lidder River in Pahalgam'],
    ['hero/dal-night-blue.webp', 'Dal Lake Shikara Fleet', 'Colourful shikaras and houseboats on Dal Lake']
  ]) {
    mediaMap.set('/images/' + s[0], { title: s[1], category: 'hero', alt: s[2] });
  }
  for (const d of SEED_DESTINATIONS) {
    mediaMap.set(d.image, { title: `${d.name} – Kashmir`, category: 'destination', alt: `${d.name}, Kashmir scenic landscape` });
  }
  for (const v of SEED_VEHICLES.slice(0, 8)) {
    mediaMap.set(v.image, { title: v.name, category: 'vehicle', alt: `${v.category} vehicle for Kashmir tours` });
  }
  for (const h of SEED_HOTELS.slice(0, 8)) {
    mediaMap.set(h.images[0], { title: h.location + ' Accommodation', category: 'hotel', alt: `${h.category} accommodation in ${h.location}` });
  }
  for (const [url, m] of mediaMap) insertMedia.run(m.title, url, m.category, m.alt);

  // Seed one representative sample booking so admin dashboard isn't completely blank at first login? Keep empty of fake bookings for integrity —
  // Real enquiries appear here cleanly. Stats for packages/destinations/media are real immediately.
  seedPersonalities(db);
  seedBlogPosts(db);
}
