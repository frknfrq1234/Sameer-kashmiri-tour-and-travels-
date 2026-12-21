import { z } from 'zod';

const cleanText = (max: number) => z.string().trim().max(max);

export const publicEnquirySchema = z
  .object({
    enquiry_type: z.enum(['tour', 'transport', 'hotel', 'contact']).default('tour'),
    name: cleanText(90).pipe(z.string().min(2, 'Please enter your full name (at least 2 characters).')),
    phone: cleanText(25).refine((v) => /^[+\d][\d\s\-()]{7,20}$/.test(v), 'Please enter a valid mobile number (8–15 digits).'),
    email: cleanText(150).pipe(z.string().email('Please enter a valid email address.')),
    arrival_date: cleanText(20).default(''),
    departure_date: cleanText(20).default(''),
    adults: z.coerce.number().int().min(0).max(60).default(2),
    children: z.coerce.number().int().min(0).max(40).default(0),
    preferred_destination: cleanText(200).default(''),
    package_id: z.union([z.coerce.number().int().positive(), z.null()]).optional().nullable(),
    package_name: cleanText(200).default(''),
    hotel_category: cleanText(100).default(''),
    selected_hotel: cleanText(200).default(''),
    selected_vehicle: cleanText(200).default(''),
    special_requirements: cleanText(2500).default(''),
    message: cleanText(3000).default(''),
    company_website: z.string().optional().default(''),
    form_started_at: z.number().optional()
  })
  .superRefine((data, ctx) => {
    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    if (data.enquiry_type !== 'contact') {
      if (!data.arrival_date || !dateRe.test(data.arrival_date) || Number.isNaN(new Date(data.arrival_date).getTime())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['arrival_date'], message: 'Please select your arrival date.' });
      }
      if (!data.departure_date || !dateRe.test(data.departure_date) || Number.isNaN(new Date(data.departure_date).getTime())) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['departure_date'], message: 'Please select your departure date.' });
      }
      if (data.arrival_date && data.departure_date && data.departure_date < data.arrival_date) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['departure_date'], message: 'Departure date must be on or after your arrival date.' });
      }
      if (data.arrival_date && dateRe.test(data.arrival_date)) {
        const minDate = new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10);
        if (data.arrival_date < minDate) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['arrival_date'], message: 'Arrival date cannot be far in the past — please choose your travel dates.' });
        }
      }
      if (data.adults < 1) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['adults'], message: 'Please add at least 1 adult traveller.' });
      }
    } else {
      if (data.message.trim().length < 10 && data.special_requirements.trim().length < 10) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['message'], message: 'Please write a short message (at least 10 characters) so we can help you.' });
      }
    }
  });

export const packageSchema = z.object({
  name: cleanText(180).pipe(z.string().min(3, 'Package name is required.')),
  slug: cleanText(120).pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may only use lowercase letters, numbers and hyphens.')),
  category: cleanText(120).pipe(z.string().min(2)),
  price: z.coerce.number().min(0).max(10000000),
  originalPrice: z.union([z.coerce.number().min(0).max(10000000), z.null()]).optional(),
  nights: z.coerce.number().int().min(0).max(60),
  days: z.coerce.number().int().min(1).max(61),
  route: cleanText(250).default(''),
  shortDescription: cleanText(600).default(''),
  description: cleanText(20000).default(''),
  image: cleanText(500).default('/images/hero/dal-sunset.webp'),
  images: z.array(cleanText(500)).max(12).default([]),
  hotelCategory: cleanText(100).default('3★ Deluxe'),
  hotelInfo: cleanText(6000).default(''),
  transportDetails: cleanText(4000).default(''),
  meals: cleanText(3000).default(''),
  itinerary: z.array(
    z.object({
      day: z.coerce.number().int().min(1).max(90),
      title: cleanText(200),
      description: cleanText(4000),
      meals: cleanText(150).optional().default(''),
      stay: cleanText(150).optional().default('')
    })
  ).max(60).default([]),
  activities: z.array(cleanText(120)).max(40).default([]),
  inclusions: z.array(cleanText(300)).max(40).default([]),
  exclusions: z.array(cleanText(300)).max(40).default([]),
  terms: cleanText(15000).default(''),
  badge: cleanText(80).default(''),
  rating: z.coerce.number().min(1).max(5).default(4.8),
  featured: z.boolean().default(false),
  enabled: z.boolean().default(true)
});

export const destinationSchema = z.object({
  name: cleanText(120).pipe(z.string().min(2)),
  slug: cleanText(120).pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
  region: cleanText(80).default('Central Kashmir'),
  tagline: cleanText(240).default(''),
  shortDescription: cleanText(600).default(''),
  description: cleanText(20000).default(''),
  image: cleanText(500).default('/images/hero/pahalgam-valley.webp'),
  gallery: z.array(cleanText(500)).max(15).default([]),
  bestTime: cleanText(500).default(''),
  duration: cleanText(200).default(''),
  distanceInfo: cleanText(300).default(''),
  altitude: cleanText(80).default(''),
  attractions: z.array(cleanText(120)).max(30).default([]),
  activities: z.array(cleanText(120)).max(30).default([]),
  featured: z.boolean().default(false),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0)
});

export const vehicleSchema = z.object({
  name: cleanText(140).pipe(z.string().min(2)),
  category: cleanText(60).default('Sedan'),
  description: cleanText(3000).default(''),
  image: cleanText(500).default('/images/vehicles/sedan.webp'),
  seats: z.coerce.number().int().min(1).max(60).default(4),
  luggage: z.coerce.number().int().min(0).max(60).default(2),
  pricePerDay: z.coerce.number().min(0).max(1000000).default(0),
  airportPickupPrice: z.coerce.number().min(0).max(1000000).default(0),
  features: z.array(cleanText(120)).max(20).default([]),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0)
});

const roomCatSchema = z.object({
  name: cleanText(120),
  price: z.coerce.number().min(0).max(1000000),
  occupancy: cleanText(80).default('2 Adults')
});

export const hotelSchema = z.object({
  name: cleanText(160).pipe(z.string().min(2)),
  slug: cleanText(120).pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)),
  location: cleanText(120).default('Srinagar'),
  category: cleanText(100).default('3★ Deluxe'),
  stars: z.coerce.number().int().min(1).max(5).default(3),
  rating: z.coerce.number().min(1).max(5).default(4.5),
  reviewsCount: z.coerce.number().int().min(0).max(100000).default(0),
  pricePerNight: z.coerce.number().min(0).max(1000000).default(0),
  roomCategories: z.array(roomCatSchema).max(15).default([]),
  facilities: z.array(cleanText(100)).max(30).default([]),
  images: z.array(cleanText(500)).max(10).default([]),
  description: cleanText(8000).default(''),
  address: cleanText(300).default(''),
  featured: z.boolean().default(false),
  enabled: z.boolean().default(true)
});

export const testimonialSchema = z.object({
  name: cleanText(100).pipe(z.string().min(2)),
  location: cleanText(100).default(''),
  rating: z.coerce.number().min(1).max(5).default(5),
  review: cleanText(2000).pipe(z.string().min(5)),
  trip: cleanText(120).default(''),
  image: cleanText(500).default(''),
  enabled: z.boolean().default(true),
  featured: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0)
});

export const faqSchema = z.object({
  question: cleanText(300).pipe(z.string().min(4)),
  answer: cleanText(6000).pipe(z.string().min(5)),
  category: cleanText(100).default('General'),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0)
});

export const bookingAdminUpdateSchema = z.object({
  status: z.enum(['New', 'Pending', 'Confirmed', 'Completed', 'Cancelled']).optional(),
  internalNotes: z.string().max(6000).optional()
});

export const emailSettingsSchema = z.object({
  businessEmail: cleanText(150).refine((v) => !v || z.string().email().safeParse(v).success, 'Invalid business email'),
  notificationEmail: cleanText(150).refine((v) => !v || z.string().email().safeParse(v).success, 'Invalid notification email'),
  fromEmail: cleanText(150).refine((v) => !v || z.string().email().safeParse(v).success, 'Invalid from email'),
  fromName: cleanText(120),
  smtpHost: cleanText(200),
  smtpPort: z.coerce.number().int().min(1).max(65535).default(587),
  smtpSecure: z.boolean().default(false),
  smtpUser: cleanText(200),
  newSmtpPassword: z.string().max(300).optional(),
  clearSmtpPassword: z.boolean().optional(),
  customerSubject: cleanText(250),
  customerBody: z.string().max(10000),
  adminSubject: cleanText(250),
  adminBody: z.string().max(10000),
  bookingConfirmationMessage: z.string().max(5000),
  autoReplyEnabled: z.boolean(),
  notifyAdminEnabled: z.boolean()
});

export const adminUserCreateSchema = z.object({
  name: cleanText(100).pipe(z.string().min(2)),
  email: cleanText(160).pipe(z.string().email()),
  password: z.string().min(10).regex(/[A-Za-z]/).regex(/\d/),
  role: z.enum(['SUPER_ADMIN', 'MANAGER', 'EDITOR'])
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(10).regex(/[A-Za-z]/).regex(/\d/, 'Use at least 10 characters including letters and numbers.')
});

export const personalitySchema = z.object({
  name: cleanText(120).pipe(z.string().min(2)),
  era: cleanText(120).default(''),
  field: cleanText(200).default(''),
  category: cleanText(100).default('Philosophy & Mind'),
  shortSummary: cleanText(600).default(''),
  biography: z.array(cleanText(8000)).max(30).default([]),
  achievements: z.array(cleanText(800)).max(30).default([]),
  contribution: z.array(cleanText(800)).max(30).default([]),
  portraitImage: cleanText(500).default(''),
  portraitAlt: cleanText(300).default(''),
  sources: z.array(z.object({ label: cleanText(200), url: cleanText(600) })).max(20).default([]),
  notesOnSources: z.string().max(4000).default(''),
  featured: z.boolean().default(true),
  enabled: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0)
});

export const blogPostSchema = z.object({
  title: cleanText(200).pipe(z.string().min(4)),
  slug: cleanText(140).pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must use lowercase letters, numbers and hyphens.')),
  category: cleanText(100).default('Travel Stories'),
  excerpt: cleanText(600).default(''),
  coverImage: cleanText(500).default('/images/hero/dal-sunset.webp'),
  readMinutes: z.coerce.number().int().min(1).max(120).default(5),
  publishedDate: cleanText(20).default(new Date().toISOString().slice(0, 10)),
  author: cleanText(120).default('Team Sameer Kashmiri Tour & Travels'),
  intro: cleanText(4000).default(''),
  sections: z.array(z.object({
    heading: cleanText(220),
    paragraphs: z.array(cleanText(8000)).max(20),
    image: cleanText(500).optional().default(''),
    imageAlt: cleanText(250).optional().default('')
  })).max(30).default([]),
  tips: z.array(cleanText(500)).max(25).default([]),
  faqs: z.array(z.object({ q: cleanText(300), a: cleanText(3000) })).max(15).default([]),
  tags: z.array(cleanText(60)).max(20).default([]),
  featured: z.boolean().default(false),
  enabled: z.boolean().default(true)
});

export const CONTENT_KEYS_FOR_EDITORS = new Set([
  'homepage_heading', 'homepage_description', 'hero_kicker', 'hero_slides', 'stats_travellers', 'stats_rating',
  'stats_experience', 'stats_support', 'offer_badge', 'offer_title', 'offer_text', 'offer_note', 'offer_image',
  'intro_heading', 'intro_text', 'cta_title', 'cta_text', 'footer_about', 'footer_note', 'transport_intro', 'hotels_intro',
  'about_intro', 'about_mission', 'about_vision', 'about_trust', 'about_commitment', 'about_expertise', 'about_image1', 'about_image2',
  'privacy_policy', 'terms_content'
]);

export const ALLOWED_ADMIN_SETTING_KEYS = new Set([
  'site_name', 'company_short', 'tagline', 'logo_url', 'favicon_url', 'brand_primary', 'brand_gold', 'brand_mountain', 'brand_ivory',
  'homepage_heading', 'homepage_description', 'hero_kicker', 'hero_slides', 'contact_phone', 'contact_email', 'business_address',
  'maps_embed_url', 'maps_link', 'business_hours', 'footer_about', 'footer_note', 'whatsapp_country_code', 'whatsapp_number',
  'whatsapp_default_message', 'whatsapp_enabled', 'social_facebook', 'social_instagram', 'social_youtube', 'social_twitter',
  'social_linkedin', 'social_pinterest', 'stats_travellers', 'stats_rating', 'stats_experience', 'stats_support', 'offer_badge',
  'offer_title', 'offer_text', 'offer_note', 'offer_image', 'intro_heading', 'intro_text', 'cta_title', 'cta_text',
  'about_intro', 'about_mission', 'about_vision', 'about_trust', 'about_commitment', 'about_expertise', 'about_image1', 'about_image2',
  'privacy_policy', 'terms_content', 'transport_intro', 'hotels_intro'
]);
