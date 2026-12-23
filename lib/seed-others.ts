export interface SeedVehicle {
  name: string;
  category: string;
  description: string;
  image: string;
  seats: number;
  luggage: number;
  pricePerDay: number;
  airportPickupPrice: number;
  features: string[];
  sortOrder: number;
}

export const SEED_VEHICLES: SeedVehicle[] = [
  {
    name: 'Comfort Sedan (Swift Dzire / Etios Class)',
    category: 'Sedan',
    description: 'Neat, fuel-efficient and ideal for couples and small families of 2–3 guests exploring Srinagar and taking comfortable valley day trips.',
    image: '/images/vehicles/sedan.webp',
    seats: 4,
    luggage: 2,
    pricePerDay: 2800,
    airportPickupPrice: 1200,
    features: ['Air-conditioned', 'Clean fabric interiors', 'Phone charging', 'Experienced hill driver', 'Dual luggage boot'],
    sortOrder: 1
  },
  {
    name: 'Compact SUV / Crossover (Brezza / Scorpio-N Class)',
    category: 'SUV',
    description: 'Higher ground clearance and strong road grip for hilly approaches, light snow stretches and slightly offbeat meadow roads.',
    image: '/images/vehicles/suv.webp',
    seats: 6,
    luggage: 4,
    pricePerDay: 5200,
    airportPickupPrice: 2200,
    features: ['Powerful AC', 'High ground clearance', 'Spacious legroom', 'Mountain-road suited', 'All-wheel terrain confidence (model dependent)'],
    sortOrder: 2
  },
  {
    name: 'Toyota Innova Crysta',
    category: 'Innova',
    description: 'Kashmir’s most loved touring vehicle — plush captain seats, generous luggage space and silky highway ride quality.',
    image: '/images/vehicles/innova-crysta.webp',
    seats: 6,
    luggage: 5,
    pricePerDay: 4200,
    airportPickupPrice: 1800,
    features: ['Captain middle-row seats', 'Rear AC vents', 'Wide windows for mountain views', 'Large boot space', 'USB charging'],
    sortOrder: 3
  },
  {
    name: 'Toyota Innova (Classic Comfort)',
    category: 'Innova',
    description: 'Dependable and roomy MPV for families and honeymoon couples wanting extra luggage space at a balanced daily tariff.',
    image: '/images/vehicles/innova.webp',
    seats: 6,
    luggage: 4,
    pricePerDay: 3600,
    airportPickupPrice: 1600,
    features: ['Air-conditioned', 'Comfortable 3-row layout', 'Reclining seats', 'Ample luggage space', 'Well-maintained fleet'],
    sortOrder: 4
  },
  {
    name: 'Maruti Ertiga (Family MPV)',
    category: 'MPV',
    description: 'Value-friendly 6-passenger family mover — nimble on valley roads and easy on the budget for medium-sized families.',
    image: '/images/vehicles/mpy-ertiga.webp',
    seats: 6,
    luggage: 3,
    pricePerDay: 3300,
    airportPickupPrice: 1500,
    features: ['Family-friendly seating', 'Air-conditioned', 'Good hill driveability', 'Foldable third row for luggage'],
    sortOrder: 5
  },
  {
    name: 'Tempo Traveller – 12 Seater',
    category: 'Tempo Traveller',
    description: 'Perfect for medium-sized groups and wedding parties who prefer to travel and sightsee together in one vehicle.',
    image: '/images/vehicles/tempo-12.webp',
    seats: 12,
    luggage: 10,
    pricePerDay: 6500,
    airportPickupPrice: 3200,
    features: ['Pushback-style seats (on request)', 'Wide panoramic windows', 'Ample group luggage bay', 'Music system', 'Dedicated driver & helper support'],
    sortOrder: 6
  },
  {
    name: 'Tempo Traveller – 17 Seater',
    category: 'Tempo Traveller',
    description: 'Spacious group transport for corporate teams, extended families and fixed-departure group tours.',
    image: '/images/vehicles/tempo-17.webp',
    seats: 16,
    luggage: 14,
    pricePerDay: 7800,
    airportPickupPrice: 3800,
    features: ['Large group seating', 'Wide aisle & tall windows', 'Generous roof/boot luggage space', 'Audio system', 'Reliable group logistics'],
    sortOrder: 7
  },
  {
    name: 'Force Urbania – Premium Luxury Van',
    category: 'Luxury',
    description: 'Business-class group travel with high roofline, plush reclining seats and wide glazing for scenic Himalayan highways.',
    image: '/images/vehicles/luxury-urbania.webp',
    seats: 10,
    luggage: 10,
    pricePerDay: 13500,
    airportPickupPrice: 6500,
    features: ['Plush reclining pushback seats', 'High roof comfort & AC airflow', 'Large tinted windows', 'Premium upholstery', 'Chauffeur service'],
    sortOrder: 8
  },
  {
    name: 'Executive Luxury Sedan (BMW / Mercedes Class)',
    category: 'Luxury',
    description: 'Arrive in executive style for special occasions, VIP airport pickups and luxury honeymoon journeys around Srinagar.',
    image: '/images/vehicles/luxury-sedan.webp',
    seats: 3,
    luggage: 2,
    pricePerDay: 12000,
    airportPickupPrice: 4500,
    features: ['Premium leather cabin', 'Dual-zone climate control', 'Executive rear comfort', 'Uniformed professional chauffeur', 'Bottled water & refreshment'],
    sortOrder: 9
  },
  {
    name: 'Premium Urbania Business Lounge',
    category: 'Luxury',
    description: 'Top-tier Urbania coach configuration for luxury group honeymoons, corporate retreats and milestone family celebrations.',
    image: '/images/vehicles/luxury-urbania-grey.webp',
    seats: 9,
    luggage: 8,
    pricePerDay: 15500,
    airportPickupPrice: 7500,
    features: ['VIP wider seats', 'Extra knee room', 'Ambient cabin lighting', 'Cooling/Heating performance', 'Onboard refreshment storage'],
    sortOrder: 10
  }
];

export interface SeedHotel {
  name: string;
  slug: string;
  location: string;
  category: string;
  stars: number;
  rating: number;
  reviewsCount: number;
  pricePerNight: number;
  roomCategories: { name: string; price: number; occupancy: string }[];
  facilities: string[];
  images: string[];
  description: string;
  address: string;
  featured: boolean;
}

export const SEED_HOTELS: SeedHotel[] = [
  {
    name: 'Chinar Palace Boutique Stay (Sample Listing)',
    slug: 'chinar-palace-boutique-srinagar',
    location: 'Srinagar',
    category: '4★ Premium',
    stars: 4,
    rating: 4.8,
    reviewsCount: 342,
    pricePerNight: 9800,
    roomCategories: [
      { name: 'Deluxe King Room', price: 9800, occupancy: '2 Adults' },
      { name: 'Lake View Premium Room', price: 12400, occupancy: '2 Adults' },
      { name: 'Chinar Family Suite', price: 16500, occupancy: '2 Adults + 2 Children' }
    ],
    facilities: ['Wi-Fi', 'Central Heating', 'Multi-cuisine Restaurant', 'Room Service', 'Parking', 'Airport Transfer', '24×7 Front Desk', 'Mountain View'],
    images: ['/images/hotels/room-balcony-wood.webp', '/images/hotels/room-classic-gold.webp', '/images/hotels/chalet-lounge.webp'],
    description: 'Inspired by the classic boutique hotels near Dal Lake’s foreshore, this sample 4★ listing blends Kashmiri walnut-wood accents with contemporary rooms, warm hospitality and easy access to Mughal Gardens and Boulevard Road cafés.',
    address: 'Boulevard / Foreshore belt, Srinagar (exact confirmed partner property shared in quote)',
    featured: true
  },
  {
    name: 'Cedar Crest Super-Deluxe Houseboat (Sample Listing)',
    slug: 'cedar-crest-super-deluxe-houseboat',
    location: 'Srinagar (Dal Lake)',
    category: 'Deluxe Houseboat',
    stars: 4,
    rating: 4.9,
    reviewsCount: 518,
    pricePerNight: 7500,
    roomCategories: [
      { name: 'Deluxe Double Cabin', price: 7500, occupancy: '2 Adults' },
      { name: 'Super-Deluxe Suite', price: 9600, occupancy: '2 Adults' },
      { name: 'Family Cabin (2 Bedrooms)', price: 13200, occupancy: '4 Guests' }
    ],
    facilities: ['Carved Cedar Interiors', 'Private Dining Deck', 'Kahwa Welcome', 'Houseboat Cook', 'Attached Bathrooms', '24×7 Caretaker', 'Shikara Transfer Assistance'],
    images: ['/images/hotels/houseboat-exterior.webp', '/images/hotels/houseboat-row.webp', '/images/hotels/houseboat-dal.webp'],
    description: 'Experience living history on water. Sample super-deluxe houseboats feature hand-carved walnut interiors, traditional Kashmiri carpets, spacious sitting rooms and front decks where morning mist lifts gently off Dal Lake.',
    address: 'Dal Lake Ghats, Srinagar (exact ghat and houseboat name confirmed on voucher)',
    featured: true
  },
  {
    name: 'Alpine Pine Ridge Resort (Sample Listing)',
    slug: 'alpine-pine-ridge-gulmarg',
    location: 'Gulmarg',
    category: '5★ Luxury',
    stars: 5,
    rating: 4.9,
    reviewsCount: 289,
    pricePerNight: 18500,
    roomCategories: [
      { name: 'Mountain View Deluxe', price: 18500, occupancy: '2 Adults' },
      { name: 'Alpine Suite with Fireplace', price: 26500, occupancy: '2 Adults' },
      { name: 'Chalet Family Residence', price: 38000, occupancy: '4 Guests' }
    ],
    facilities: ['Bukhari / Room Heating', 'Multi-cuisine Fine Dining', 'Spa & Wellness (On Request)', 'Ski Drying Room', 'Gondola Transfers Coordination', 'Wi-Fi', '24×7 Concierge'],
    images: ['/images/hotels/chalet-balcony.webp', '/images/destinations/gulmarg-4.webp', '/images/hotels/room-warm-mountain.webp'],
    description: 'Representing Gulmarg’s finest alpine resorts, this sample 5★ category listing is built for snow-season cosiness and summer meadow views — think timber balconies, crackling bukharis and misty deodar sunrises.',
    address: 'Gulmarg Meadow Resort Belt, Baramulla District (seasonal accessibility applies)',
    featured: true
  },
  {
    name: 'Lidder Valley Pine Cottage (Sample Listing)',
    slug: 'lidder-valley-pine-cottage-pahalgam',
    location: 'Pahalgam',
    category: '4★ Premium',
    stars: 4,
    rating: 4.7,
    reviewsCount: 264,
    pricePerNight: 11500,
    roomCategories: [
      { name: 'Pine View Deluxe Cottage', price: 11500, occupancy: '2 Adults' },
      { name: 'Lidder Valley Suite', price: 14800, occupancy: '2 Adults' },
      { name: 'Family Attic Cottage', price: 18900, occupancy: '4 Guests' }
    ],
    facilities: ['River / Mountain View', 'Room Heating', 'Garden Lawn', 'Multi-cuisine Restaurant', 'Room Service', 'Parking', 'Pony Trail Assistance'],
    images: ['/images/hotels/cottage-pines.webp', '/images/hotels/room-suite-modern.webp', '/images/destinations/pahalgam-2.webp'],
    description: 'Set amid deodar pines in the style of Pahalgam’s classic cottage resorts, this category offers timber verandas, crisp mountain air and easy access to Pahalgam’s bazaar and valley excursions.',
    address: 'Lidder Valley Resort Belt, Pahalgam (Pahalgam local taxi norms apply for valley trips)',
    featured: true
  },
  {
    name: 'Shalimar Terrace Grand (Sample Listing)',
    slug: 'shalimar-terrace-grand-srinagar',
    location: 'Srinagar',
    category: '5★ Luxury',
    stars: 5,
    rating: 4.8,
    reviewsCount: 410,
    pricePerNight: 16500,
    roomCategories: [
      { name: 'Deluxe Lake-facing Room', price: 16500, occupancy: '2 Adults' },
      { name: 'Royal Heritage Suite', price: 24500, occupancy: '2 Adults' }
    ],
    facilities: ['Infinity Lawn View', 'Fine Dining & Buffet Breakfast', 'Spa & Fitness Centre', 'Concierge', 'Heated Indoor Pool (Seasonal, Property Dependent)', 'Valet Parking', 'Wi-Fi'],
    images: ['/images/hotels/room-suite-modern.webp', '/images/hotels/heritage-suite.webp', '/images/destinations/mughal-gardens-3.webp'],
    description: 'A representative 5★ luxury stay category for travellers who appreciate five-star service, manicured garden views and refined Kashmiri decor within a short drive of Srinagar’s historic Mughal gardens.',
    address: 'Mughal Gardens / Boulevard belt, Srinagar',
    featured: false
  },
  {
    name: 'Sonamarg Glacier View Lodge (Sample Listing)',
    slug: 'sonamarg-glacier-view-lodge',
    location: 'Sonamarg',
    category: '3★ Deluxe',
    stars: 3,
    rating: 4.5,
    reviewsCount: 138,
    pricePerNight: 7200,
    roomCategories: [
      { name: 'Valley View Double Room', price: 7200, occupancy: '2 Adults' },
      { name: 'Deluxe Family Room', price: 9400, occupancy: '3 Adults' }
    ],
    facilities: ['Bukhari / Electric Heating', 'Hot Water (Scheduled)', 'Home-style Restaurant', 'Mountain Views', 'Parking', 'Local Trek Advice'],
    images: ['/images/hotels/room-suite-warm.webp', '/images/destinations/sonamarg-2.webp', '/images/hotels/room-family-twin.webp'],
    description: 'Practical, welcoming and scenic mountain lodging representing Sonamarg’s seasonal hotel category. Ideal for early morning glacier excursions without the long return drive from Srinagar.',
    address: 'Sonamarg Bazaar / Valley Side (operates typically late May to October/November)',
    featured: false
  },
  {
    name: 'Kongposh Comfort Residency (Sample Listing)',
    slug: 'kongposh-comfort-residency-srinagar',
    location: 'Srinagar',
    category: '3★ Deluxe',
    stars: 3,
    rating: 4.5,
    reviewsCount: 520,
    pricePerNight: 4600,
    roomCategories: [
      { name: 'Standard Double Room', price: 4600, occupancy: '2 Adults' },
      { name: 'Deluxe Triple Room', price: 5900, occupancy: '3 Adults' }
    ],
    facilities: ['Wi-Fi', 'Breakfast Buffet', 'Room Service', 'Lift / Elevator', 'Taxi Desk', 'Power Backup', 'Clean En-suite Bath'],
    images: ['/images/hotels/room-classic-gold.webp', '/images/hotels/room-family-twin.webp', '/images/hotels/room-warm-mountain.webp'],
    description: 'Great value for budget-conscious families and groups who prioritise clean, warm rooms, dependable hot water, friendly staff and convenient access to Srinagar’s shopping and food streets.',
    address: 'Srinagar City Centre Belt (near Lal Chowk / Residency Road category locations)',
    featured: true
  },
  {
    name: 'Chinar Heritage Haveli (Sample Listing)',
    slug: 'chinar-heritage-haveli-srinagar',
    location: 'Srinagar',
    category: 'Boutique Heritage',
    stars: 4,
    rating: 4.8,
    reviewsCount: 196,
    pricePerNight: 12800,
    roomCategories: [
      { name: 'Heritage Deluxe Room', price: 12800, occupancy: '2 Adults' },
      { name: 'Colonial Four-Poster Suite', price: 17200, occupancy: '2 Adults' }
    ],
    facilities: ['Heritage Walnut Architecture', 'Curated Kashmiri Dining', 'Private Library Lounge', 'Garden Sit-outs', 'Butler / Concierge Service', 'Wi-Fi'],
    images: ['/images/hotels/heritage-suite.webp', '/images/hotels/room-balcony-wood.webp', '/images/hotels/chalet-lounge.webp'],
    description: 'For travellers who love heritage charm over chain hotels — ornate walnut ceilings, papier-mâché lamps and stories of old Srinagar in an intimate heritage homestay atmosphere.',
    address: 'Heritage residential quarter, Srinagar',
    featured: false
  },
  {
    name: 'Alpine Meadow Glamp Tents (Sample Listing)',
    slug: 'alpine-meadow-glamp-tents',
    location: 'Sonamarg / Pahalgam Outskirts',
    category: 'Luxury Camps',
    stars: 4,
    rating: 4.6,
    reviewsCount: 114,
    pricePerNight: 8900,
    roomCategories: [
      { name: 'Swiss Glamping Tent (Double)', price: 8900, occupancy: '2 Adults' },
      { name: 'Family Meadow Tent', price: 11500, occupancy: '4 Guests' }
    ],
    facilities: ['Attached Camp Bathroom', 'Comfy Quilts & Blankets', 'Open Dining / Bonfire Area (Weather Permitting)', 'Guided Trek Assistance', 'Packed Lunches'],
    images: ['/images/hotels/camp-mountains.webp', '/images/hotels/camp-tents.webp', '/images/experiences/camping.webp'],
    description: 'Sleep under starry Himalayan skies with the sound of a glacial stream nearby. These are seasonal premium camps with real beds, cosy bedding and dining setups — subject to weather and operating season.',
    address: 'Designated seasonal camping zones outside town centres (exact meadow confirmed seasonally)',
    featured: false
  },
  {
    name: 'Tulip Valley Budget Rooms (Sample Listing)',
    slug: 'tulip-valley-budget-rooms-srinagar',
    location: 'Srinagar',
    category: 'Budget-friendly (2–3★)',
    stars: 3,
    rating: 4.3,
    reviewsCount: 280,
    pricePerNight: 3100,
    roomCategories: [
      { name: 'Budget Standard Room', price: 3100, occupancy: '2 Adults' },
      { name: 'Budget Twin Room', price: 3500, occupancy: '2 Adults' }
    ],
    facilities: ['Clean Linen & Room Cleaning', 'Hot Water (Morning & Evening Slots)', 'Wi-Fi at Reception', 'Helpful Local Staff', 'Market Access Nearby'],
    images: ['/images/hotels/room-family-twin.webp', '/images/hotels/room-warm-mountain.webp'],
    description: 'Our entry-level clean & honest budget category in Srinagar for backpackers and student groups who spend the whole day outdoors exploring valleys and simply need a safe, tidy place to sleep.',
    address: 'Downtown/South Srinagar approach belt, Srinagar',
    featured: false
  }
];

export const SEED_TESTIMONIALS = [
  { name: 'Priya & Rohan Malhotra', location: 'New Delhi', rating: 5, review: 'Our honeymoon with Talib Tours and Travels felt straight out of a film. The houseboat was spotless and romantic, our shikara man at sunset was so sweet, and every hotel transfer happened right on time.', trip: 'Romantic Kashmir Honeymoon', image: '' },
  { name: 'Rajesh Kulkarni', location: 'Pune', rating: 5, review: 'Travelling with my parents (aged 68 and 71) can be tricky in hilly areas. Their team planned such gentle timings, arranged a roomy Innova Crysta and checked on us every evening. Truly felt like family looking after us.', trip: 'Kashmir Family Delight', image: '' },
  { name: 'Ananya Iyer', location: 'Bengaluru', rating: 5, review: 'Gulmarg Gondola tickets and Pahalgam local union taxi rules confuse so many tourists — Talib’s team explained everything upfront and had tickets pre-booked. No stress, no surprises, just gorgeous views.', trip: 'Gulmarg Winter Snow Escape', image: '' },
  { name: 'Mohammed Faizan', location: 'Hyderabad', rating: 4.8, review: 'Our group of 14 travelled in a Tempo Traveller. Clean seats, courteous driver and very tasty Kashmiri food at the halal-friendly hotels arranged for us. Special mention for their honest guidance about snow weather.', trip: 'Group Valley Tour', image: '' },
  { name: 'Sneha Chatterjee', location: 'Kolkata', rating: 5, review: 'I am a repeat Kashmir visitor and wanted offbeat places. Doodhpathri and Yusmarg suggestions were magical — far fewer crowds and some of the best photos of my life! Excellent local knowledge.', trip: 'Customized Offbeat Tour', image: '' },
  { name: 'Vikram Desai', location: 'Ahmedabad', rating: 5, review: 'Booked a budget package for 4N/5D and got much cleaner hotels than expected. Transparent pricing and instant replies on WhatsApp before and during our trip.', trip: 'Kashmir on a Budget', image: '' }
];

export const SEED_FAQS = [
  {
    question: 'What is the best time to visit Kashmir for my holiday?',
    answer: 'It depends on what you dream of seeing. April to June brings blooming Mughal gardens, pleasant weather and lush meadows. July to September is great for green valleys, Tulip/Mughal heritage and offbeat escapes. October to mid-November is famous for golden and crimson chinar leaves. December to March is winter wonderland time — heavy snow, Gulmarg skiing, snowmen and warm cosiness.',
    category: 'Planning',
    sortOrder: 1
  },
  {
    question: 'How does the booking enquiry work? Do I pay online immediately?',
    answer: 'Submitting an enquiry through our forms or WhatsApp button does NOT deduct money or lock a non-refundable payment. It creates an enquiry record in our system with a unique reference number. Our Kashmir travel specialist contacts you, understands your exact dates and hotel preferences and sends a clear written quotation. Only after you approve and pay an agreed booking advance (against a receipt) is your booking confirmed.',
    category: 'Booking & Payment',
    sortOrder: 2
  },
  {
    question: 'Are Gulmarg Gondola tickets included in packages?',
    answer: 'Because Gondola tickets are governed by official online booking rules and specific date/time slots, they are listed in inclusions only on packages that explicitly mention ‘Gondola tickets included’. On other packages, your advisor can help pre-book tickets in advance with the official fee included in your final quote, or you can purchase directly at official counters subject to availability.',
    category: 'Packages',
    sortOrder: 3
  },
  {
    question: 'Why do some valleys require local union taxis or ponies?',
    answer: 'Kashmir’s local taxi and pony associations have long-standing agreements governing sightseeing inside areas such as Aru and Betaab (from Pahalgam), Thajiwas/Zero Point (from Sonamarg) and specific internal points in Gulmarg. Outside vehicles often cannot operate directly to certain points. Our team coordinates local registered vehicles for you smoothly and shares expected regulated rates in advance.',
    category: 'Transport',
    sortOrder: 4
  },
  {
    question: 'Can I customise hotels, destinations or the number of days?',
    answer: 'Absolutely! Almost every package on this site is a starting blueprint. You can change hotel categories (3★, 4★, 5★ or houseboats), add extra nights in Gulmarg or Pahalgam, remove long drives or combine offbeat destinations like Doodhpathri, Yusmarg, Gurez and Bangus. Simply mention your ideas in the Special Requirements box on our Booking page.',
    category: 'Packages',
    sortOrder: 5
  },
  {
    question: 'What should I pack for a Kashmir trip?',
    answer: 'Pack comfortable walking shoes with good grip, layered clothing and sunglasses/sunscreen. Even in summer, evenings on Dal Lake and nights in Gulmarg can be chilly — carry a warm jacket or fleece. For December–March, pack thermal innerwear, woollens, waterproof winter jacket, gloves, beanie and snow boots (waterproof shoes/gum boots can also be rented in Gulmarg).',
    category: 'Planning',
    sortOrder: 6
  },
  {
    question: 'Is mobile internet and cash access available everywhere in Kashmir?',
    answer: 'Srinagar and major towns have good 4G/mobile connectivity and plenty of ATMs (networks may occasionally pause during security advisories). Tourist hubs like Gulmarg and Pahalgam towns have decent coverage. Remote areas like Gurez Valley, Bangus and certain stretches on mountain passes have limited or no mobile signal. We recommend carrying sufficient cash for local pony rides, entry tickets and small cafés, and using UPI where accepted.',
    category: 'General',
    sortOrder: 7
  },
  {
    question: 'How are hotel photographs and star ratings shown on the website handled?',
    answer: 'Hotels listed in our initial showcase illustrate real accommodation categories across Kashmir with representative photos to help you visualise style and budget. Before you confirm payment, we share the exact hotel names, room categories, current photos and inclusion details of the properties reserved for you — and you approve them in your booking voucher.',
    category: 'Hotels',
    sortOrder: 8
  },
  {
    question: 'Can I visit Gurez Valley and Bangus Valley in winter?',
    answer: 'Generally no — these valleys lie beyond high snowbound passes such as Razdan Pass which close for long stretches in winter (typically late autumn until late spring, exact dates weather-dependent). Bangus and Gurez are best visited roughly June to September subject to local road and weather advisories. For winter trips, we craft equally magical snow experiences in Gulmarg, Srinagar, Pahalgam (accessible areas) and surrounding meadows.',
    category: 'Destinations',
    sortOrder: 9
  },
  {
    question: 'Is Kashmir suitable for families with children and senior citizens?',
    answer: 'Yes, thousands of families travel happily every season! The key is sensible pacing: avoiding overly packed sightseeing days, choosing hotels near the main valley centres to reduce packing/unpacking and taking altitude gently (most popular towns sit between 1,600 m and 2,700 m). Tell us ages and mobility needs in Special Requirements and we will build a kind, comfortable itinerary.',
    category: 'Planning',
    sortOrder: 10
  }
];

const DEFAULT_PRIVACY = `## Who We Are
Talib Tours and Travels is a Kashmir-based travel and tourism service helping guests plan holidays, transport, hotel stays and customised tours in Kashmir, India. This Privacy Policy explains what personal information we collect when you use our website and how we use and protect it.

## Information We Collect
When you submit a booking enquiry, contact form or WhatsApp enquiry, we collect details you provide, such as your full name, mobile number, email address, arrival and departure dates, number of adults and children, preferred destinations, hotel preferences and special requirements (which may include dietary needs or accessibility requests).

We also collect limited technical and usage information (such as pages visited, approximate time of visit and browser request metadata like IP address) for website security, fraud/spam prevention, rate limiting and understanding how visitors use our site.

## How We Use Your Information
- To respond to your enquiry and prepare personalised travel quotations.
- To book and coordinate hotels, transportation and activities only after you confirm and approve your itinerary.
- To communicate itinerary updates, travel advisories, confirmations and customer support.
- To maintain internal administrative records, prevent spam and comply with applicable legal obligations.

We do NOT sell your personal information to third parties. Information necessary to fulfil a confirmed booking (for example, guest names and phone numbers for hotel check-in or driver coordination) is shared only with relevant travel service providers involved in your trip.

## WhatsApp and External Links
Our website includes WhatsApp enquiry buttons that open WhatsApp in your browser or app with a pre-filled message. Once you message us on WhatsApp, WhatsApp’s own privacy policy also applies. Links to social media sites and Google Maps follow the privacy policies of those respective platforms.

## Cookies & Local Storage
We use essential session cookies for secure administrator authentication in our private admin dashboard (these do not track you for advertising) and minimal local storage in your browser for display preferences such as remembering smooth transitions or basic preferences. No advertising-tracking pixels are used by our default setup.

## Data Security & Retention
Our database access is protected by role-based administrator authentication, server-side permission checks and encrypted password storage. Sensitive settings such as SMTP passwords are encrypted at rest on the server and never exposed to public pages. We retain enquiry records for legitimate business, accounting and customer-service purposes and periodically review older records.

## Your Rights
You may request access to, correction of or deletion of your personal enquiry information stored with us by contacting us through the details on our Contact Us page or via WhatsApp. Please note that certain booking records may be retained where required for tax, accounting or legal compliance.

## Updates to This Policy
We may update this Privacy Policy from time to time. The latest version is always published on this page.`;

const DEFAULT_TERMS = `## 1. About These Terms
These Terms and Conditions govern your use of the website of Talib Tours and Travels and the travel, accommodation and transportation services you enquire about or book through us. By submitting an enquiry or booking with us, you agree to the terms stated here and in your written booking voucher/quotation.

## 2. Enquiries, Quotations & Confirmations
Submitting a booking enquiry on this website records your request in our system and provides you with a reference number. An enquiry alone does not constitute a confirmed booking. A booking is considered confirmed only when:
- Both parties agree on a final written quotation specifying itinerary, hotels (or hotel category), dates, vehicle type and inclusions; and
- The agreed booking advance or full payment is received and acknowledged by us in writing.

## 3. Pricing, Taxes & Payments
Prices displayed on the website are indicative ‘starting from’ rates per person on twin-sharing basis unless clearly stated otherwise. Final prices depend on actual travel dates (peak dates attract higher hotel rates), group size, room category, vehicle class and selected inclusions. Applicable taxes (such as GST) are itemised on your formal invoice. Payment methods and instalment schedules are communicated on your invoice.

## 4. Cancellations, Changes & Refunds
Hotel, houseboat, airline and local transport suppliers have their own cancellation policies that vary by season and property. Specific cancellation deadlines and refund slabs applicable to your trip will be mentioned in your written quotation before payment. In general, bookings cancelled closer to travel dates attract higher non-recoverable supplier charges. Refunds for cancelled confirmed bookings, once processed, follow the timeframes of the payment method used.

## 5. Hotels, Houseboats & Accommodation
Website photographs and sample hotel listings illustrate accommodation categories and styles. Exact property names, room categories and facilities are confirmed in your booking voucher. Standard check-in and check-out times follow hotel policies (commonly around 12:00 PM–2:00 PM check-in and 12:00 PM check-out). Early check-in and late check-out are subject to availability. Where a confirmed hotel becomes unavailable due to circumstances outside our control, an alternative of equal or higher category is offered after discussion with you.

## 6. Transportation & Local Taxi Union Rules
Our vehicles operate with licensed local drivers experienced in mountain roads. Vehicle hire is subject to hill-driving safety limits (driving typically restricted after dark on certain routes), reasonable daily kilometre/hour allowances and local parking/traffic regulations. Local union taxi rules require guests to hire local registered vehicles for certain inner valleys (such as Betaab/Aru from Pahalgam, Thajiwas/Zero Point from Sonamarg and specific Gulmarg points). Charges for such local vehicles and pony rides are payable directly unless specifically written into your inclusions.

## 7. Weather, Road Closures & Force Majeure
Kashmir’s mountainous terrain is subject to snowfall, landslides, heavy rain, road closures, Gondola suspensions due to wind, and administrative restrictions. Many destinations (including Sonamarg road access, Gurez Valley via Razdan Pass and certain camps) are strictly seasonal. While we make every effort to complete itineraries, we are not liable for delays or modifications caused by force majeure events beyond reasonable human control. We work with you to rearrange itineraries safely or substitute alternative destinations of comparable experience.

## 8. Gondola Tickets & Third-Party Activities
Tickets for Gulmarg Gondola are subject to official online availability and local weather conditions. Adventure and leisure activities like skiing, paragliding, river rafting, sledging and pony rides are performed by independent local operators at the guest’s own discretion and under those operators’ safety rules. Guests should disclose relevant medical conditions and consider appropriate travel insurance.

## 9. Guest Conduct & Valuables
Guests are requested to respect local customs, religious places (modest dress and head coverings where required), environmental cleanliness (avoid littering meadows and lakes) and heritage monuments. Guests are responsible for their personal belongings, travel documents and valuables. Smoking and alcohol consumption are subject to local laws and hotel/vehicle policies.

## 10. Website Content & Contact
We strive to keep destination, hotel and transport information accurate and current, and update content regularly through our management system. For any queries, clarification of terms or grievances, please contact Talib Tours and Travels using the phone, WhatsApp or email address listed on our Contact Us page.`;

export const DEFAULT_SETTINGS: Record<string, string> = {
  _seed_version: '1',
  site_name: 'Talib Tours and Travels',
  company_short: 'Talib Tours and Travels',
  tagline: 'Discover Kashmir – Paradise on Earth.',
  logo_url: '/images/logo-talib-main.png',
  favicon_url: '/images/logo-icon.png',
  brand_primary: '#0E3B2E',
  brand_gold: '#C99A3B',
  brand_mountain: '#2D5D7C',
  brand_ivory: '#0E355E',
  homepage_heading: 'Experience the Magic of Kashmir',
  homepage_description: 'Your Journey, Our Responsibility.',
  hero_kicker: 'Discover Kashmir – Paradise on Earth.',
  hero_slides: JSON.stringify([
    { id: 'hero-1', image: '/images/hero/dal-sunset.webp', location: 'Dal Lake, Srinagar', caption: 'Golden hour on Kashmir’s liquid mirror' },
    { id: 'hero-2', image: '/images/hero/gulmarg-gondola.webp', location: 'Gulmarg Gondola', caption: 'Soar above snow peaks and fir forests' },
    { id: 'hero-3', image: '/images/hero/dal-shikaras.webp', location: 'Dal Lake Shikaras', caption: 'Tradition drifting on tranquil water' },
    { id: 'hero-4', image: '/images/hero/pahalgam-valley.webp', location: 'Pahalgam Valley', caption: 'Where the Lidder sings through deodars' }
  ]),
  contact_phone: '+91 99999 00000',
  contact_email: 'talibstourtravels@gmail.com',
  business_address: 'Boulevard Road, Dal Lake Area, Srinagar, Jammu & Kashmir 190001, India',
  business_hours: 'Monday – Sunday: 9:00 AM – 8:00 PM IST · 24×7 on-trip support for travelling guests',
  maps_embed_url: 'https://www.google.com/maps?q=Dal+Lake,+Srinagar,+Jammu+and+Kashmir&output=embed',
  maps_link: 'https://www.google.com/maps?q=Dal+Lake,+Srinagar,+Jammu+and+Kashmir',
  whatsapp_country_code: '91',
  whatsapp_number: '9999900000',
  whatsapp_default_message: 'Assalam-o-Alaikum Talib Tours and Travels! I am planning a trip to Kashmir and would love to know more about your packages and best prices.',
  whatsapp_enabled: 'true',
  social_facebook: 'https://www.facebook.com/share/1FrUVgU8wM/',
  social_instagram: 'https://www.instagram.com/talibs_tour_and_travels_kashmr?knvt=MTJyazE2b252cjZqOQ==',
  social_youtube: 'https://www.youtube.com/@Talibs-Tour-And-Travels-Kmr',
  social_twitter: 'https://x.com/',
  social_linkedin: '',
  social_pinterest: '',
  stats_travellers: '12,500+',
  stats_rating: '4.9/5',
  stats_experience: '10+ Yrs',
  stats_support: '24×7',
  intro_heading: 'Paradise Is Not Just a Place. It Is How You Experience It.',
  intro_text:
    'At Talib Tours and Travels, we don’t believe in rushing you from one crowded stop to another. Born and based in Kashmir, our team plans journeys with the care of a local host inviting you into their home — misty mornings on Dal Lake, quiet paths through deodar forests, and meals shared over steaming Kashmiri Kahwa.\n\nFrom curated honeymoon escapes and relaxed family holidays to offbeat trails in Gurez and Bangus, we handle the details with warmth, clarity and responsibility.',
  offer_badge: 'Seasonal Privilege · Limited Windows',
  offer_title: 'Complimentary Sunset Shikara & Kahwa Welcome on Selected Packages',
  offer_text: 'Plan a 5-night+ Kashmir holiday for spring blossoms, golden chinar season or your dreamy winter snow escape and enjoy a complimentary one-hour private Shikara cruise on Dal Lake plus traditional Kashmiri Kahwa & saffron dry-fruit welcome on selected tour packages.',
  offer_note: 'Seasonal promotional offer on selected packages — mention “Kashmir Special Offer” in your enquiry to confirm eligibility, dates and hotel category inclusions.',
  offer_image: '/images/hero/dal-sunset.webp',
  cta_title: 'Your Kashmir Story Begins With a Hello',
  cta_text: 'Tell us your dates, travel dreams and budget — our local team will craft a transparent, personalised itinerary without pressure or hidden surprises.',
  footer_about:
    'Talib Tours and Travels is a Kashmir-based travel company crafting unforgettable family holidays, honeymoons, luxury escapes, adventure journeys and offbeat explorations across the Valley of Kashmir.',
  footer_note: 'Crafted by Furqan Farooq with Talib Tours and Travels',
  transport_intro:
    'Travel comfortably across Kashmir’s mountain roads with clean, well-maintained vehicles and courteous local drivers who know every curve from Srinagar to Gurez. Choose sedans for couples, roomy Innovas and SUVs for families, spacious Tempo Travellers for groups and luxury Urbania or executive sedans for special occasions.',
  hotels_intro:
    'From cedar-carved deluxe houseboats floating on Dal Lake to snowy mountain resorts in Gulmarg and pine-cottage retreats in Pahalgam, we curate accommodation matched to your comfort and budget.',
  about_intro:
    'Talib Tours and Travels is proudly rooted in the heart of Kashmir — a team of local travel planners, mountain drivers and hospitality professionals who call this paradise home. We know the rhythms of our valleys better than anyone: which Gondola window beats the morning rush, when Dal Lake turns to liquid gold, which homestays in Gurez serve the warmest meals and how to plan gentle, joyful days for elders and little ones.\n\nOver the years our mission has stayed simple: help visitors experience Kashmir with the same love, honesty and hospitality we would offer our own family. Whether you are planning your very first shikara ride or returning for the tenth time to chase snow or chinar gold, we build journeys around people — never just pre-printed templates.',
  about_mission:
    'To make Kashmir travel effortless, authentic and unforgettable for every guest by combining thoughtful local planning, transparent pricing, carefully verified stays and heartfelt on-trip hospitality.',
  about_vision:
    'To be a trusted, internationally recognised name in Kashmiri tourism — celebrated not only for showing travellers the beauty of the Valley, but for protecting its culture, respecting its communities and setting a benchmark for honest, responsible tourism.',
  about_trust: [
    '100% Kashmir-Based Team — Our planners and ground team live here year-round and know local road conditions, seasonal timings and hidden gems first-hand.',
    'Clear, Itemised Pricing — No last-minute surprise add-ons. Inclusions, exclusions, local union taxi rules and ticket policies are explained clearly before you pay.',
    'Verified Stays & Careful Drivers — We work with hotels, houseboats and drivers chosen for cleanliness, safety record, hospitality and genuine traveller feedback.',
    'Honest Seasonal Advice — If a valley road is snowbound or weather is unstable, we tell you openly and suggest an equally beautiful alternative rather than risking disappointment.',
    'Personal On-Trip Care — You get a dedicated trip contact on WhatsApp and phone throughout your stay in Kashmir, from airport pickup to farewell drop.'
  ].join('\n'),
  about_commitment:
    'Every traveller places their most precious thing in our hands — their time together. Our commitment to customer satisfaction means listening carefully to what matters most to you, responding promptly when you message us, confirming every hotel and vehicle detail in writing, and standing by your side throughout your journey. From a child’s first sight of snow to a couple’s quiet sunset on Dal Lake, we measure our success by the warmth of your memories and the trust you place in us.',
  about_expertise:
    'Our Kashmir tourism expertise goes beyond famous postcards. Alongside Srinagar, Gulmarg, Pahalgam and Sonamarg, we specialise in authentic offbeat circuits — Doodhpathri, Yusmarg, Kokernag, Verinag, Aharbal, Wular Lake, Gurez Valley and Bangus Valley — planned with realistic drive times, seasonal access checks and local union taxi coordination. We also bring Kashmir’s rich cultural, literary and artistic heritage closer to curious travellers, because paradise here is as much its people and stories as its mountains.',
  about_image1: '/images/about/chalet-balcony.webp',
  about_image2: '/images/about/valley-vista.webp',
  privacy_policy: DEFAULT_PRIVACY,
  terms_content: DEFAULT_TERMS
};
