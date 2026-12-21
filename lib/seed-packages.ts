export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals?: string;
  stay?: string;
}

export interface SeedPackage {
  name: string;
  slug: string;
  category: string;
  price: number;
  originalPrice?: number;
  nights: number;
  days: number;
  route: string;
  shortDescription: string;
  description: string;
  image: string;
  images: string[];
  hotelCategory: string;
  hotelInfo: string;
  transportDetails: string;
  meals: string;
  itinerary: ItineraryDay[];
  activities: string[];
  inclusions: string[];
  exclusions: string[];
  terms: string;
  badge: string;
  rating: number;
  featured: boolean;
}

const D = '/images/destinations';
const PKG = '/images/packages';
const EXP = '/images/experiences';

const STANDARD_TERMS = [
  'Pricing: All prices shown are indicative starting rates per person on twin-sharing basis for a minimum of 2 adults travelling together. Your formal written quotation confirms exact hotel names/category, room type, dates and total amount payable before any payment is requested.',
  'Taxes & validity: Applicable GST is stated clearly on your formal invoice. Rates are subject to seasonal surcharges (peak summer, Christmas/New Year, Diwali/long weekends and heavy snowfall dates) which your advisor will highlight in advance.',
  'Payment & cancellation: A booking advance (typically 25–30%) confirms hotels and vehicle on receipt of payment against a receipt. Balance payment schedule and hotel/transport cancellation slabs are itemised in your quotation. Unavoidable natural events or government advisories are handled fairly under supplier policies and travel insurance terms where applicable.',
  'Local union taxis & tickets: In Kashmir, certain interior sightseeing points (such as Thajiwas/Zero Point in Sonamarg, Betaab & Aru valleys around Pahalgam, and specific pony/taxi union points in Gulmarg) require local registered union vehicles or horses arranged directly at their regulated stands. Unless specifically listed in ‘Inclusions’, these are payable directly by guests.',
  'Entry & tickets: Monument/garden entry fees, Mughal garden tickets, Gondola Phase I & Phase II tickets (unless explicitly included), shikara rides (unless included), rafting, pony rides, skiing hire and lessons, and personal expenses are excluded unless stated.',
  'Weather & mountain access: Kashmir’s mountain weather is dynamic. Snowfall, landslides, Gulmarg Gondola wind-related pauses, or seasonal closure of roads such as Sonamarg/Zoji La approach and Razdan Pass (Gurez Valley) can change plans. Our team will proactively suggest the best safe alternative sightseeing options of comparable value.',
  'Hotels: Listed properties and images illustrate the accommodation category. Final hotel confirmation is shared in your voucher. Room views, heaters/bukhari usage and early check-in/late check-out depend on selected hotel and availability.',
  'Adventure safety: Skiing, rafting, paragliding, sledging and trekking are weather- and fitness-dependent and conducted by licensed/local professional operators with their safety instructions. Comprehensive travel insurance is strongly recommended.'
].join('\n');

const BASE_INCLUSIONS = [
  'Accommodation on double/twin-sharing basis in selected category hotels',
  'Daily breakfast and dinner (MAP basis) as specified in the itinerary',
  'Airport (Srinagar SXR) pickup and drop in a private vehicle',
  'Private air-conditioned vehicle for inter-city transfers & sightseeing as per itinerary (airport-to-hotel cab follows local hill rules)',
  'Driver allowance, parking, tolls and interstate/state taxes for the included vehicle itinerary',
  'Dedicated trip support from our Kashmir-based travel team on call/WhatsApp during your journey'
];

const BASE_EXCLUSIONS = [
  'Airfare, train tickets and travel insurance (available on request)',
  'Gondola tickets, monument/garden entry tickets and camera fees unless explicitly included',
  'Pony/horse rides, sledging, snow clothing/gum-boot rental, skiing lessons/equipment hire and local union taxi charges for restricted interior points',
  'Lunch (unless specifically mentioned), alcoholic beverages, laundry and personal shopping',
  'Any increase in cost due to natural calamity, road blockade or extended stay not under our control'
];

type DaySeed = { title: string; description: string; meals?: string; stay?: string };
function makeItinerary(items: DaySeed[]): ItineraryDay[] {
  return items.map((it, idx) => ({ day: idx + 1, ...it }));
}

export const SEED_PACKAGES: SeedPackage[] = [
  // 1-2: Kashmir family packages
  {
    name: 'Kashmir Family Delight – Srinagar, Gulmarg & Pahalgam',
    slug: 'kashmir-family-delight-5n-6d',
    category: 'Kashmir family packages',
    price: 28500,
    originalPrice: 33200,
    nights: 5,
    days: 6,
    route: 'Srinagar → Gulmarg → Pahalgam → Srinagar',
    shortDescription: 'A gentle-paced family favourite balancing Shikara fun, Gulmarg snow play (seasonal) and Pahalgam’s pine meadows.',
    description:
      'Designed with families in mind, this 5-night journey keeps hotel stays comfortable and drives thoughtfully spaced so children and elders can enjoy Kashmir without feeling rushed. Stay three nights in Srinagar in well-rated family hotels, head up to Gulmarg for a full day of Gondola views and meadow/snow fun, and spend a night beside the Lidder River in Pahalgam.\n\nKids adore the colourful shikaras on Dal Lake and pony rides through pine clearings, while adults love leisurely Mughal garden strolls and authentic Kashmiri meals. Our family-friendly cabs have comfortable legroom and practical luggage space, and our trip coordinator checks on your comfort daily.',
    image: `${PKG}/family-snow.webp`,
    images: [`${PKG}/family-snow.webp`, `${D}/gulmarg.webp`, `${D}/pahalgam-2.webp`, `${D}/mughal-gardens.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '3 nights in a family-friendly 3★ Deluxe hotel in Srinagar (twin rooms subject to availability), 1 night in a clean, well-heated 3★ Deluxe riverside-side hotel in Pahalgam and 1 night on a Deluxe cedar Houseboat on Dal Lake — representative of well-rated mid-range stays with family dining options.',
    transportDetails: 'Private AC Sedan for 2–3 adults (or SUV/Innova on request) for all transfers and included sightseeing from Srinagar airport. Spacious Innova Crysta upgrade available for larger families or extra luggage. Note: inside Pahalgam valleys, local union vehicles handle Betaab/Aru circuits.',
    meals: 'Daily breakfast & dinner at hotels (MAP basis); 1 welcome Kashmiri Kahwa & traditional Kehwa welcome hamper on arrival.',
    itinerary: makeItinerary([
      { title: 'Arrival in Srinagar & Sunset Shikara', description: 'Meet our representative at Srinagar Airport and transfer to your hotel in Srinagar. Freshen up and relax. In the evening, glide on Dal Lake in a private 1-hour Shikara ride past lotus gardens and houseboats as the sun sets behind the hills.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Mughal Gardens, Hazratbal & Old Srinagar', description: 'After breakfast visit Nishat Bagh and Shalimar Bagh along the Zabarwan foothills, admire views of Dal Lake from Chashme Shahi, and visit Hazratbal’s serene lakeside surroundings (dress modestly; optional). Evening free for exploring Lal Chowk / Polo View market or shopping for pashmina and papier-mâché.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Full-day Gulmarg Excursion & Gondola Views', description: 'Drive through apple orchards to Gulmarg (~2 hrs). Spend the day enjoying the alpine meadows and Gondola rides (tickets booked/purchased as per quote — can be pre-added on request). Winter adds snow play and sledging on open slopes. Return to Srinagar or upgrade to stay in Gulmarg — itinerary shown with Srinagar return for easy family logistics.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Srinagar to Pahalgam via Saffron & Avantipora', description: 'Check out and drive to Pahalgam (~2.5–3 hrs). En route stop at saffron fields around Pampore (seasonal purple blooms in October) and explore the ancient stone ruins at Avantipora or apple orchards (seasonal). Check in and enjoy an unhurried evening along the Lidder River promenade.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Pahalgam Leisure & Srinagar Houseboat Night', description: 'Morning relaxed stroll by the Lidder River (option for local union cab excursion to Aru/Betaab at direct local rates — details in terms). Later return to Srinagar for a memorable final night on a deluxe cedar houseboat on Dal Lake, complete with warm Kashmiri hospitality and lakeside dinner.', meals: 'Breakfast, Dinner', stay: 'Deluxe Houseboat, Srinagar' },
      { title: 'Breakfast by the Lake & Departure', description: 'Enjoy breakfast on the houseboat deck overlooking Dal Lake. Check out at standard houseboat timings and transfer comfortably to Srinagar Airport with sweet Kashmiri memories and assistance with luggage.', meals: 'Breakfast' }
    ]),
    activities: ['Shikara ride on Dal Lake', 'Mughal Gardens family stroll', 'Gulmarg Gondola viewpoint outing', 'Snow/meadow fun (seasonal)', 'Pahalgam riverside walk', 'Optional pony ride on official stands'],
    inclusions: [...BASE_INCLUSIONS, 'Complimentary 1-hour Shikara ride on Dal Lake (shared/private on quotation)', 'One houseboat night (Day 5) with breakfast and dinner'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS,
    badge: 'Family Favourite',
    rating: 4.8,
    featured: true
  },
  {
    name: 'Fun-Filled Kashmir Family Vacation with Gurez or Sonamarg Choice',
    slug: 'kashmir-family-adventure-6n-7d',
    category: 'Kashmir family packages',
    price: 34900,
    originalPrice: 39900,
    nights: 6,
    days: 7,
    route: 'Srinagar → Gulmarg → Pahalgam → Sonamarg → Srinagar',
    shortDescription: 'Cover Kashmir’s iconic four valleys in a week with spacious SUV travel, gondola fun and riverside picnics for kids.',
    description:
      'If your family wants to experience every major postcard scene of Kashmir in one well-orchestrated week, this itinerary delivers. With spacious SUV or Innova Crysta comfort throughout, you visit Gulmarg’s famous slopes, Pahalgam’s riverside valley, Sonamarg’s glacier country (seasonal May–October) and Srinagar’s lakes and gardens.\n\nEvery second day is paced gently with open meadow time so younger travellers can simply run, build snowmen (in season), ride ponies from official stands and enjoy fresh Kahwa by running streams. Vegetarian, Jain-friendly or kids’ meal preferences can be noted in special requirements and pre-communicated to hotels.',
    image: `${PKG}/family-meadow.webp`,
    images: [`${PKG}/family-meadow.webp`, `${D}/sonamarg.webp`, `${D}/betaab-valley-2.webp`, `${D}/dal-lake-2.webp`],
    hotelCategory: '4★ Premium',
    hotelInfo: '3 nights in Srinagar in a 4★ Premium family hotel with buffet breakfast options, 1 night in Gulmarg (comfortable heated mountain resort category) and 2 nights in Pahalgam (4★ Premium riverside resort category). Exact named options shared in your personalised quote.',
    transportDetails: 'Private Toyota Innova Crysta / SUV throughout for the family with experienced mountain driver, keeping daily driving hours comfortable. Airport pickup & drop included.',
    meals: 'Daily buffet or fixed-menu breakfast & dinner (MAP); packed/juice stops on longer excursion days.',
    itinerary: makeItinerary([
      { title: 'Welcome to Kashmir & Old City Walk', description: 'Arrive at Srinagar Airport, meet your driver and check in to your Srinagar hotel. In the afternoon visit Hazratbal’s tranquil shore (optional) and stroll the lively market lanes around Polo View / Residency Road for souvenirs and Kashmiri snacks.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Gulmarg Overnighter & Alpine Meadows', description: 'Drive to Gulmarg after breakfast. Check into your mountain resort and head out to enjoy meadow views, Gondola Phase 1 sightseeing (tickets optional) or snow slopes in winter. Breathe crisp mountain air and stay overnight in Gulmarg to beat day-tripper crowds.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Morning in Gulmarg to Pahalgam via Srinagar', description: 'Enjoy a relaxed breakfast amidst pines, take a gentle walk around St. Mary’s Church / golf meadow viewpoints and proceed to Srinagar for lunch break, continuing onward to Pahalgam in the afternoon.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Aru & Betaab Valley Discovery Day', description: 'Use a local sightseeing cab (arranged by our team; local charges clarified on booking) to explore Betaab Valley’s rushing stream and Aru Valley’s sweeping horse meadows. Return to your Pahalgam resort for an evening chai by the Lidder.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Sonamarg – The Meadow of Gold (Seasonal)', description: 'Drive along the scenic Sindh Valley to Sonamarg (subject to seasonal road opening, typically late May–October). Enjoy glacier views toward Thajiwas and alpine streams before returning to Srinagar in the evening.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Doodhpathri Meadows or Dal Lake Houseboat Leisure', description: 'Choose between an offbeat day trip to Doodhpathri’s milky streams and rolling hills (on direct day-trip add-on quote) OR a leisurely Srinagar day visiting Shankaracharya viewpoint and an extended Shikara cruise on Dal Lake (included Shikara cruise).', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Fond Farewell to Kashmir', description: 'After a hearty breakfast, check out and depart for Srinagar Airport with pre-planned timings accounting for security check queues during peak season.', meals: 'Breakfast' }
    ]),
    activities: ['Gulmarg meadow exploration', 'Gondola sightseeing (optional add-on)', 'Aru & Betaab valley sightseeing', 'Sonamarg alpine drive (seasonal)', 'Shikara ride on Dal Lake', 'Family picnic time'],
    inclusions: [...BASE_INCLUSIONS, 'Private 1-hour Shikara ride on Dal Lake', 'Spacious SUV / Innova Crysta private transfers'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Sonamarg option: During winter or heavy snow months, Sonamarg is replaced with a full-day Doodhpathri or Yusmarg meadow excursion of equal charm at no surprise cost difference discussed upfront.',
    badge: 'Best of Kashmir',
    rating: 4.9,
    featured: true
  },

  // 3-4: Honeymoon packages
  {
    name: 'Romantic Kashmir Honeymoon – Dal Lake & Snow Valleys',
    slug: 'romantic-kashmir-honeymoon-5n-6d',
    category: 'Honeymoon packages',
    price: 38500,
    originalPrice: 45500,
    nights: 5,
    days: 6,
    route: 'Srinagar (Houseboat) → Gulmarg → Pahalgam',
    shortDescription: 'Candlelit moments on a deluxe houseboat, a private sunset Shikara and misty romance in Gulmarg and Pahalgam.',
    description:
      'Celebrate the beginning of forever in paradise. This carefully composed honeymoon blends intimate experiences with scenic beauty: a flower-decorated deluxe houseboat on Dal Lake, a private Shikara ride at sunset with saffron Kahwa served on deck, two nights of dreamy views in Gulmarg and two magical nights beside Pahalgam’s whispering deodars.\n\nThoughtful honeymoon touches are built in: honeymoon cake celebration, room decoration on arrival night (subject to hotel setup), complimentary Kahwa experience and flexible timing so you are never herded into rigid group schedules. Couples can also request a private photographer session in Mughal Gardens as an add-on.',
    image: `${PKG}/honeymoon-snow.webp`,
    images: [`${PKG}/honeymoon-snow.webp`, `${PKG}/honeymoon-houseboat.webp`, `${D}/dal-lake-3.webp`, `${D}/pahalgam.webp`],
    hotelCategory: '4★ Premium',
    hotelInfo: '1 romantic night on a Super-Deluxe / Deluxe Plus Houseboat on Dal Lake with private bedroom & sitting area; 2 nights in a Premium heated room at a scenic resort in Gulmarg; 2 nights in a Deluxe Valley-View room at a riverside-category resort in Pahalgam. Specific hotel names proposed & confirmed before booking.',
    transportDetails: 'Private AC Sedan (upgrade to Innova Crysta for extra romance & space) exclusively for the couple for all transfers and sightseeing days from Srinagar Airport.',
    meals: 'Daily breakfast & romantic dinner (MAP) at hotels/houseboat; 1 complimentary candlelight dinner setup at hotel restaurant (food & soft beverages as per restaurant menu; advance notice required).',
    itinerary: makeItinerary([
      { title: 'Arrival & Magical Houseboat Welcome', description: 'Arrive in Srinagar where our driver greets you with a warm welcome and transfers you to your deluxe houseboat on Dal Lake. Check into your flower-decorated room (couples’ decor on arrival night). Enjoy an hour-long private sunset Shikara ride as dusk paints the lake gold.', meals: 'Dinner (plus complimentary honeymoon cake)', stay: 'Deluxe Houseboat, Dal Lake' },
      { title: 'Mughal Romance & Gardens in Bloom', description: 'Breakfast on the houseboat deck. Later check out from the houseboat (store or shift smoothly) and visit Nishat Bagh, Shalimar Bagh and Pari Mahal viewpoint for dreamy couple photos overlooking Dal Lake. Evening at leisure for boutique shopping on Boulevard Road.', meals: 'Breakfast, Dinner', stay: 'Srinagar (Premium Hotel)' },
      { title: 'Honeymoon in Gulmarg – Peaks & Pines', description: 'Drive through romantic pine-lined roads to Gulmarg (~2 hours). Check in to your hotel, then head out for a leisurely meadow walk or Gondola ride (tickets can be pre-booked on request) towards Kongdori’s breathtaking alpine panorama. Cosy dinner at the hotel.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Gulmarg Morning to Pahalgam by the Lidder', description: 'Wake up to crisp mountain views and relaxed breakfast. Begin your scenic drive down via Srinagar toward Pahalgam with photo stops amid saffron fields and apple orchards en route (seasonal). Check in to your valley-side resort.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Aru & Betaab Dreams or Quiet Riverside Escape', description: 'Spend a blissful day exploring Aru Valley and Betaab Valley (local sightseeing cab/union arrangements pre-coordinated) or simply enjoy a private riverside picnic setup away from busy spots (optional add-on). Candlelight dinner arranged at your hotel in the evening (advance notice needed).', meals: 'Breakfast, Dinner (1 candlelight dinner)', stay: 'Pahalgam' },
      { title: 'Last Morning on the Lidder & Departure', description: 'Slow breakfast with views of pine forests and the Lidder River. Check out and transfer to Srinagar Airport in your private vehicle with unforgettable memories.', meals: 'Breakfast' }
    ]),
    activities: ['Private sunset Shikara ride', 'Couple photos at Pari Mahal & Mughal Gardens', 'Gulmarg Gondola outing', 'Candlelight dinner experience', 'Aru & Betaab meadow excursions', 'Room honeymoon decoration'],
    inclusions: [...BASE_INCLUSIONS, '1-night stay in a deluxe houseboat with private Shikara sunset ride (1 hour)', 'Honeymoon room decoration on arrival night & honeymoon cake', '1 candlelight dinner setup (food & soft beverages as per menu)'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Honeymoon gestures: Cake and flower decoration are seasonal/venue-dependent and arranged once your hotel confirmation is locked; if a specific decor item is unavailable it is replaced with an equivalent welcome gesture.',
    badge: 'Honeymoon Special',
    rating: 4.9,
    featured: true
  },
  {
    name: 'Royal Kashmir Honeymoon – Luxury Chalets & Private Moments',
    slug: 'royal-luxury-honeymoon-6n-7d',
    category: 'Honeymoon packages',
    price: 56800,
    originalPrice: 64900,
    nights: 6,
    days: 7,
    route: 'Srinagar Luxury → Gulmarg Chalet → Pahalgam Luxury',
    shortDescription: 'Indulge in 5-star heritage elegance, valley-view suites, couple spa time and scenic helicopter/picnic options on request.',
    description:
      'Crafted for couples who want Kashmir in its most refined, indulgent form, this 6-night honeymoon stays in premium 5-star / boutique luxury properties, spacious valley-facing rooms and heritage-inspired chalets. Expect unhurried mornings, curated mountain-view dining and a private chauffeur who knows the quietest photo spots.\n\nAdd-on magic can be woven in on request — a photographer for a traditional Kashmiri or western couple shoot in Srinagar’s heritage gardens, couple spa wellness session in Srinagar or Gulmarg, or a private candlelit meadow dinner setup (season & location permitting). Every detail is confirmed with you in advance so there are never surprise bills.',
    image: `${PKG}/luxury-houseboat.webp`,
    images: [`${PKG}/luxury-houseboat.webp`, `${PKG}/snow-chalet.webp`, `/images/hotels/chalet-balcony.webp`, `${D}/mughal-gardens.webp`],
    hotelCategory: '5★ Luxury',
    hotelInfo: '2 nights in a luxury 5★ hotel/boutique palace-hotel in Srinagar, 2 nights in a premier luxury resort/chalet category in Gulmarg (heated rooms & fireplaces subject to room category), and 2 nights in a luxury resort in Pahalgam. Suite upgrades available on request.',
    transportDetails: 'Chauffeur-driven premium Innova Crysta (top-end variant) or luxury SUV exclusively for the couple throughout the trip, including airport transfers and station-to-station transfers.',
    meals: 'Daily breakfast & gourmet dinner (MAP / Ala-carte credit) at luxury hotels; complimentary welcome fruit basket, box of premium dry fruits & bottle of non-alcoholic sparkling welcome drink.',
    itinerary: makeItinerary([
      { title: 'Arrive in Royal Comfort & Heritage Houseboat Tea', description: 'Chauffeur-driven pickup from Srinagar Airport in an Innova Crysta. Check in to your 5★ luxury Srinagar hotel and unwind with welcome refreshments. In the evening enjoy a private decorated Shikara ride with traditional Kashmiri Kahwa and saffron sweets.', meals: 'Dinner', stay: 'Srinagar (5★ Luxury)' },
      { title: 'Srinagar Heritage, Gardens & Couple Wellness', description: 'Late, leisurely breakfast followed by a private guided visit to Nishat & Shalimar Mughal Gardens and Hazratbal / Old City craft workshops at your preferred pace. Afternoon free to relax or book an optional couple spa session at your hotel (advance booking suggested).', meals: 'Breakfast, Dinner', stay: 'Srinagar (5★ Luxury)' },
      { title: 'Ascend to Gulmarg in Luxury', description: 'Scenic drive to Gulmarg. Check in to your luxury alpine resort and enjoy afternoon tea overlooking snow peaks or wildflower slopes. Spend the day at leisure or take a pre-arranged Gondola Phase 1 & Phase 2 excursion (Gondola tickets included up to Phase 1 — check inclusions, Phase 2 on request subject to weather).', meals: 'Breakfast, Dinner', stay: 'Gulmarg Luxury Resort' },
      { title: 'Alpine Leisure Day in Gulmarg', description: 'Full day to savour Gulmarg your way: snow sports or skiing lessons (optional add-on in winter), pony ride to Khilanmarg viewpoint (direct payment locally), quiet spa time or simply unwinding with a book by a warm window. Private bonfire setup where permitted by hotel (optional seasonal).', meals: 'Breakfast, Dinner', stay: 'Gulmarg Luxury Resort' },
      { title: 'Pahalgam – The Ultimate Riverside Retreat', description: 'After breakfast drive to Pahalgam through rolling green valleys and orchards. Check in to your luxury Pahalgam resort and spend the afternoon unwinding by the Lidder River with afternoon tea and snacks.', meals: 'Breakfast, Evening Tea, Dinner', stay: 'Pahalgam Luxury Resort' },
      { title: 'Private Pahalgam Exploration & Special Dinner', description: 'Enjoy a tailored day trip to Betaab Valley and Aru Valley in local valley vehicles with our driver coordinating smooth transitions. Evening reserved for a special chef’s recommendation dinner at your resort restaurant.', meals: 'Breakfast, Dinner', stay: 'Pahalgam Luxury Resort' },
      { title: 'Farewell Breakfast & Transfer to Airport', description: 'Enjoy a long farewell breakfast, check out and depart for Srinagar Airport in your private luxury vehicle. Our team ensures smooth airport drop and follows up to make sure your journey home is seamless.', meals: 'Breakfast' }
    ]),
    activities: ['Decorated private Shikara cruise with Kahwa', 'Guided Mughal heritage walk', 'Gulmarg Gondola Phase 1 experience', 'Alpine resort leisure & spa options', 'Betaab & Aru private valley exploration', 'Chef’s special romantic dinner'],
    inclusions: [...BASE_INCLUSIONS, 'Gulmarg Gondola Phase 1 tickets included per person (subject to official online availability)', 'Private decorated Shikara ride with Kahwa & saffron refreshments', 'Premium honeymoon welcome amenities & bouquet', 'All transfers & included sightseeing in top-variant Innova Crysta'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Spa & special setups: Spa therapies and private outdoor setups are arranged in advance on request and subject to resort schedule; prices for add-ons beyond the inclusions are quoted transparently in writing.',
    badge: 'Signature Luxury',
    rating: 5.0,
    featured: true
  },

  // 5-6: Luxury Kashmir tours
  {
    name: 'Kashmir Signature Luxury – 5-Star Stays & Private Experiences',
    slug: 'kashmir-signature-luxury-6n-7d',
    category: 'Luxury Kashmir tours',
    price: 92000,
    originalPrice: 108000,
    nights: 6,
    days: 7,
    route: 'Srinagar → Gulmarg → Pahalgam → Srinagar',
    shortDescription: 'Five-star hospitality, private heritage walks, slow travel and the finest views of Gulmarg, Pahalgam and Dal Lake.',
    description:
      'Our Signature Luxury tour is designed for discerning travellers who value privacy, impeccable hospitality and effortless pacing. Rather than ticking off ten stops a day, you immerse yourself in a few extraordinary settings — Srinagar’s heritage lakefront, Gulmarg’s alpine splendour and Pahalgam’s serene valley forests.\n\nExpect premium 5-star brands or heritage boutique resorts (final selection shared for approval), top-variant SUV/Innova Crysta transfers with a courteous driver-guide, priority assistance with Gondola tickets, a curated Wazwan tasting experience at a reputed local restaurant and plenty of breathing room to linger over Kahwa and mountain light.',
    image: `/images/hotels/chalet-balcony.webp`,
    images: [`/images/hotels/chalet-balcony.webp`, `/images/hero/dal-sunset.webp`, `/images/hotels/cottage-pines.webp`, `${D}/gulmarg.webp`],
    hotelCategory: '5★ Luxury',
    hotelInfo: '3 nights in a landmark 5★ luxury hotel in Srinagar overlooking Dal Lake/gardens (Superior/Deluxe category or higher), 1 night in a top-tier heated resort in Gulmarg, and 2 nights in a premier luxury resort in Pahalgam. Flexible mix of luxury hotel & super-deluxe houseboat on request.',
    transportDetails: 'Premium chauffeur-driven Toyota Innova Crysta or luxury SUV (Mercedes/Land Rover category available on special request at custom quote) for the entire tour with professional experienced hill chauffeur.',
    meals: 'Daily breakfast & gourmet dinner (MAP) at luxury hotels; 1 signature Kashmiri Wazwan tasting dinner experience at a curated local dining venue (advance reservation); daily evening tea/refreshments selected days.',
    itinerary: makeItinerary([
      { title: 'Private Arrival & Lakefront Sunset', description: 'VIP airport greeting and private transfer to your 5-star Srinagar hotel. Spend the late afternoon unwinding in luxury amenities. At golden hour, step onto a private deluxe Shikara for a serene 2-hour cruise through quiet corners of Dal Lake and Nagin/Lotus channels with tea service on board.', meals: 'Dinner', stay: 'Srinagar – 5★ Luxury' },
      { title: 'Private Curated Srinagar Heritage & Crafts', description: 'Private guided excursion to the Mughal Gardens with historical context, followed by an insider visit to a master papier-mâché artisan workshop and a curated pashmina showroom experience (no obligation to buy). Return to your hotel for leisure or spa time.', meals: 'Breakfast, Dinner', stay: 'Srinagar – 5★ Luxury' },
      { title: 'Private Journey to Gulmarg & Gondola Heights', description: 'Drive in comfort to Gulmarg with scenic orchard stops. Check in to your alpine resort and take a priority-timed Gondola ride (Phase 1 tickets included; Phase 2 pre-attempted subject to official slots & weather). In the evening enjoy a refined multi-course dinner at the resort.', meals: 'Breakfast, Dinner', stay: 'Gulmarg – Luxury Resort' },
      { title: 'Unhurried Gulmarg Morning to Pahalgam', description: 'Enjoy slow morning tea in Gulmarg before driving to Pahalgam via Srinagar’s lush countryside. Savour an artisanal lunch stop en route (direct/arranged) and check in to your Pahalgam luxury resort for a quiet evening by the river.', meals: 'Breakfast, Dinner', stay: 'Pahalgam – Luxury Resort' },
      { title: 'Exclusive Pahalgam Valley Experience', description: 'Explore Betaab and Aru valleys early to enjoy them in soft morning light and smaller crowds. Return for a relaxed afternoon by the Lidder River. In the evening enjoy a signature Kashmiri Wazwan tasting dinner arranged at a recommended local or hotel dining venue.', meals: 'Breakfast, Dinner (Wazwan experience)', stay: 'Pahalgam – Luxury Resort' },
      { title: 'Back to Srinagar – Leisure & Shopping at Ease', description: 'Drive back to Srinagar at a relaxed pace. Check into your luxury hotel for an afternoon at leisure — book a spa ritual (optional add-on), stroll the gardens or shop with our local shopping guide for authentic GI-tagged crafts and saffron.', meals: 'Breakfast, Dinner', stay: 'Srinagar – 5★ Luxury' },
      { title: 'Luxury Farewell & Departure', description: 'Breakfast at leisure (early breakfast box arranged for morning flights on request), private transfer to Srinagar Airport and warm farewell from our team.', meals: 'Breakfast' }
    ]),
    activities: ['Private 2-hour Shikara with tea service', 'Heritage & Mughal Gardens guided walk', 'Artisan & craft workshop visit', 'Gondola Phase 1 included ride', 'Wazwan tasting dinner', 'Aru & Betaab early-light visit'],
    inclusions: [...BASE_INCLUSIONS, 'Gulmarg Gondola Phase 1 tickets (advance online booking attempted on your behalf; subject to official quota)', 'Private 2-hour deluxe Shikara cruise with Kahwa & dry fruit service', 'Curated artisan & pashmina craft visit with local expert host', '1 signature Kashmiri Wazwan tasting dinner', 'Private top-variant Innova Crysta throughout'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS,
    badge: 'Editor’s Choice',
    rating: 4.9,
    featured: true
  },
  {
    name: 'Himalayan Grandeur – Royal Houseboats & Alpine Resorts',
    slug: 'himalayan-grandeur-luxury-7n-8d',
    category: 'Luxury Kashmir tours',
    price: 118000,
    originalPrice: 134000,
    nights: 7,
    days: 8,
    route: 'Srinagar → Gulmarg → Pahalgam → Sonamarg → Srinagar',
    shortDescription: 'Eight days of pure indulgence including a heritage houseboat night, luxury mountain resorts and Sonamarg glacier grandeur.',
    description:
      'Eight days of pure Kashmir indulgence combining our two greatest luxury traditions — sleeping on a beautifully restored heritage houseboat with finely carved walnut interiors, and retreating to upscale mountain resorts in Gulmarg and Pahalgam. When travelling between May and October, this itinerary also takes you into dramatic Sonamarg alpine landscapes for glacier views in comfortable luxury.\n\nEvery transfer is private, every meal plan generous, and every day balanced with scenic highlights and time to breathe. Ideal for milestone anniversaries, multi-generational luxury family vacations or long-awaited dream honeymoons.',
    image: `/images/hotels/houseboat-exterior.webp`,
    images: [`/images/hotels/houseboat-exterior.webp`, `/images/hotels/heritage-suite.webp`, `/images/destinations/sonamarg.webp`, `/images/hotels/chalet-lounge.webp`],
    hotelCategory: '5★ Luxury',
    hotelInfo: '2 nights on a Premium Heritage / Super Deluxe Houseboat on Dal Lake (private luxury suites & dining deck) and/or Srinagar 5★ hotel combo on request; 2 nights in a 5★/top-luxury Gulmarg resort; 2 nights in Pahalgam’s top-tier luxury resort; 1 night in a premium hotel in Srinagar on return.',
    transportDetails: 'Private luxury SUV / Toyota Innova Crysta with dedicated chauffeur throughout all 8 days (airport pickup & drop plus all transfers and included excursions).',
    meals: 'Daily breakfast & lavish dinner (MAP); 2 special lakeside/riverfront dining experiences (1 houseboat Kashmiri trout/delicacy dinner, 1 Pahalgam garden barbecue/high tea setup on availability).',
    itinerary: makeItinerary([
      { title: 'Arrive in Srinagar & Step Aboard Your Heritage Houseboat', description: 'Private transfer from Srinagar Airport to the ghats of Dal Lake. Board your heritage houseboat via a welcoming Shikara or side gangway. Admire walnut-carved interiors, have an afternoon tea on deck and enjoy a sunset Shikara cruise.', meals: 'Evening Kahwa & Snacks, Dinner', stay: 'Heritage Houseboat, Dal Lake' },
      { title: 'Dawn Floating Market & Mughal Splendour', description: 'Rise early (optional ~6 am) to witness the enchanting floating vegetable market from a Shikara before breakfast. Later explore Shalimar Bagh and Nishat Bagh with your private local guide and visit the famous tulip gardens (in spring season) or Pari Mahal.', meals: 'Breakfast, Dinner', stay: 'Heritage Houseboat, Dal Lake' },
      { title: 'Into the High Meadows of Gulmarg', description: 'Disembark after a leisurely breakfast and drive to Gulmarg. Check in to your luxury resort with panoramic mountain views. Spend the afternoon exploring Khilanmarg viewpoints via Gondola Phase 1 & Phase 2 (Phase 1 & 2 tickets included — subject to official online availability & weather clearance).', meals: 'Breakfast, Dinner', stay: 'Gulmarg Luxury Resort' },
      { title: 'Gulmarg Alpine Day at Leisure', description: 'A full unscheduled day in Gulmarg to pursue your passion: winter skiing with a pre-arranged certified instructor (lesson fees on optional quote), summer meadow trekking, golfing on the meadow course (green fees direct) or simply enjoying the spa and gourmet lounges.', meals: 'Breakfast, Dinner', stay: 'Gulmarg Luxury Resort' },
      { title: 'Royal Transfer to Pahalgam & Lidder Riverside Evening', description: 'Scenic drive from Gulmarg via Srinagar outskirts to Pahalgam (~4–5 hrs total with breaks). Check into your riverside luxury resort and enjoy an evening high tea by the rushing Lidder River.', meals: 'Breakfast, Dinner', stay: 'Pahalgam Luxury Resort' },
      { title: 'Aru, Betaab & Kolhoi Foothill Views', description: 'Dedicated day for Pahalgam’s celebrated landscapes — Aru Valley’s horse-filled meadows, Betaab Valley’s streamside forests and the scenic drive along Lidder Valley (local valley union cabs coordinated). Evening chef’s special dinner at your resort.', meals: 'Breakfast, Dinner', stay: 'Pahalgam Luxury Resort' },
      { title: 'Sonamarg Glacier Excursion (Seasonal) & Return to Srinagar', description: 'Drive north-east through Sindh Valley to Sonamarg (seasonal operation, generally late May–October; in winter replaced with a luxury Gulmarg return or Doodhpathri excursion tailored to road access). Marvel at Thajiwas snow peaks and glacier streams before returning to your Srinagar luxury hotel for the farewell night.', meals: 'Breakfast, Dinner', stay: 'Srinagar 5★ Luxury Hotel' },
      { title: 'Departure with Lifetime Memories', description: 'Private chauffeur transfer to Srinagar Airport after breakfast, assistance with luggage and a thank-you Kashmiri dry fruit favour pack to take home.', meals: 'Breakfast' }
    ]),
    activities: ['Floating market dawn Shikara tour', 'Gulmarg Gondola Phase 1 & 2 (subject to weather)', 'Luxury resort spa/leisure days', 'Aru & Betaab scenic exploration', 'Sonamarg Thajiwas glacier excursion (seasonal)', 'Kashmiri craft & saffron curated shopping'],
    inclusions: [...BASE_INCLUSIONS, '2 nights in a Premium Heritage/Super-Deluxe Houseboat on Dal Lake', 'Gulmarg Gondola Phase 1 & Phase 2 tickets included (subject to availability & weather)', 'Dawn floating market Shikara excursion with guide', 'Dry fruit welcome & farewell hamper'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Seasonality note: Sonamarg itinerary runs during seasonal road-open months. In winter or heavy snow closures, the equivalent luxury day is crafted in Gulmarg or Srinagar countryside with your approval on booking.',
    badge: 'Ultra Luxury',
    rating: 5.0,
    featured: false
  },

  // 7-8: Budget-friendly tours
  {
    name: 'Kashmir on a Budget – Classic 4N/5D Explorer',
    slug: 'kashmir-budget-explorer-4n-5d',
    category: 'Budget-friendly tours',
    price: 15900,
    originalPrice: 18900,
    nights: 4,
    days: 5,
    route: 'Srinagar → Gulmarg & Pahalgam (Day Trips)',
    shortDescription: 'Clean, well-located 3★ stays and all the essential highlights of Kashmir at a smart, wallet-friendly price.',
    description:
      'Think Kashmir is beyond your budget? Think again. Our classic 4-night budget explorer proves you don’t need luxury suites to experience magical mornings on Dal Lake, towering Gulmarg peaks or the turquoise Lidder River. You stay in clean, comfortable, guest-rated budget/deluxe 3★-category hotels in Srinagar with warm hospitality and hearty breakfast.\n\nReturning to Srinagar each night saves on accommodation costs and keeps you close to affordable local restaurants and markets. All essential sightseeing — Mughal Gardens, a Shikara ride on Dal Lake, a full day in Gulmarg and a full day in Pahalgam — is included in your private cab schedule so you travel comfortably without squeezing into strangers’ vehicles.',
    image: `${D}/doodhpathri.webp`,
    images: [`${D}/doodhpathri.webp`, `${D}/mughal-gardens-2.webp`, `${D}/gulmarg.webp`, `${D}/srinagar-2.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '4 nights in a verified, clean and guest-rated Budget/Deluxe hotel in Srinagar (non-lakefront city/foreshore approach location, well-reviewed and tidy with attached bathroom, hot water timings as per hotel policy, and room heater on request with/without extra local charge depending on season — clarified in voucher).',
    transportDetails: 'Private AC Sedan (Swift Dzire / Honda Amaze or similar) for airport transfers and day trips to Gulmarg & Pahalgam. Cost-saving option: shared-vehicle variants also available on request for solo budget travellers.',
    meals: 'Daily breakfast (CP basis for 4N package) plus 1 Kashmiri dinner on arrival day; remaining dinners open so you can sample pocket-friendly local eateries — MAP breakfast & dinner upgrade easily available at nominal add-on price.',
    itinerary: makeItinerary([
      { title: 'Arrival in Srinagar & Dal Lake Evening', description: 'Budget-friendly private pickup from Srinagar Airport. Check in to your hotel and settle in. In the late afternoon enjoy a complimentary shared/group or short private Shikara ride (1 hour from central Dal Lake ghats on Shalimar/Lake Ghat routes) for those famous Dal Lake reflections.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Full-Day Pahalgam – Lidder Valley Vibes', description: 'Early breakfast and drive to Pahalgam (~3 hrs). Enjoy free time along the Lidder River banks, admire mountain views and soak in pine forests. Optional inner valley sightseeing to Aru/Betaab via local union vehicles at regulated direct charges (pay locally). Return to Srinagar in the evening.', meals: 'Breakfast', stay: 'Srinagar' },
      { title: 'Gulmarg Day Excursion & Meadow Magic', description: 'Drive to Gulmarg (~2 hrs). Stroll the meadows, visit St. Mary’s Church area and enjoy mountain views. Opt for Gondola tickets directly at official booking window (or pre-booked on your behalf with official fee). Return to Srinagar by evening.', meals: 'Breakfast', stay: 'Srinagar' },
      { title: 'Mughal Gardens & Srinagar Local Charm', description: 'Half-day guided drive through Nishat Bagh and Shalimar Bagh (garden entry tickets direct or small add-on), Shankaracharya view point, and afternoon free for exploring Lal Chowk markets or relaxing at Boulevard cafés.', meals: 'Breakfast', stay: 'Srinagar' },
      { title: 'Departure with Beautiful Memories', description: 'Check out and private transfer to Srinagar Airport with sweet memories and great photos — without overspending.', meals: 'Breakfast' }
    ]),
    activities: ['Dal Lake Shikara ride', 'Pahalgam Lidder river sightseeing', 'Gulmarg full-day meadow trip', 'Mughal Gardens & Srinagar city tour', 'Budget local bazaar exploration'],
    inclusions: ['4 nights hotel accommodation in Srinagar (budget/deluxe category) on twin-sharing basis', 'Daily breakfast + 1 dinner on arrival day', 'Private AC Sedan for airport transfers and all included sightseeing days (Gulmarg & Pahalgam day trips)', '1-hour Shikara ride on Dal Lake', 'Driver charges, fuel & parking for included itinerary'],
    exclusions: [...BASE_EXCLUSIONS, 'Dinners after Day 1 unless MAP plan selected in quotation', 'Local union cab charges for Aru/Betaab/Thajiwas interior sightseeing'],
    terms: STANDARD_TERMS,
    badge: 'Best Value',
    rating: 4.6,
    featured: true
  },
  {
    name: 'Smart Kashmir Saver – Srinagar, Gulmarg & Sonamarg (5N/6D)',
    slug: 'smart-kashmir-saver-5n-6d',
    category: 'Budget-friendly tours',
    price: 19500,
    originalPrice: 23200,
    nights: 5,
    days: 6,
    route: 'Srinagar → Sonamarg (seasonal) & Gulmarg Day Trips',
    shortDescription: 'Six days of iconic lakes, snow peaks and meadows with smart hotel choices and free airport transfers.',
    description:
      'A sweet spot for value-conscious couples and small friend groups who want extra breathing time in Srinagar alongside classic Gulmarg and Sonamarg experiences. With 5 nights in a comfortable budget-plus hotel near the Srinagar lake/market belt and all travel in a private Sedan cab, you get private comfort at sensible prices.\n\nChoose between Sonamarg’s glacial drama (seasonal) or Doodhpathri’s hidden green meadows if visiting outside Sonamarg’s road-open months — so your package never disappoints due to mountain winter closures.',
    image: `${D}/sonamarg-4.webp`,
    images: [`${D}/sonamarg-4.webp`, `${D}/gulmarg-2.webp`, `${D}/kokernag.webp`, `${D}/wular-lake-2.webp`],
    hotelCategory: 'Budget-friendly (2–3★)',
    hotelInfo: '5 nights in a hand-picked budget-plus (2–3★ standard) hotel in Srinagar on twin-sharing with clean en-suite rooms and morning breakfast; MAP (breakfast + dinner) or extra-night houseboat upgrade available.',
    transportDetails: 'Private AC Sedan for Srinagar airport transfers, Gulmarg, Sonamarg (seasonal) and Srinagar sightseeing days.',
    meals: 'Daily breakfast and dinner (MAP basis) at your hotel — best value for travellers who prefer hassle-free meals included.',
    itinerary: makeItinerary([
      { title: 'Arrive in Srinagar', description: 'Arrive at Srinagar Airport and take your pre-booked private transfer to the hotel. Relax in the evening with a walk along Boulevard Road by Dal Lake.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Srinagar Gardens & Shikara Ride', description: 'Visit Chashme Shahi, Nishat Bagh and Shalimar Bagh and enjoy a relaxing 1-hour Shikara ride on Dal Lake in the late afternoon.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Gulmarg Full-Day Excursion', description: 'Full-day excursion to Gulmarg: meadows, pine trails and optional Gondola ride (tickets direct/optional pre-booking). In winter enjoy snow views and hot noon chai.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Sonamarg Excursion or Doodhpathri Meadows', description: 'Drive to Sonamarg via Ganderbal and Sindh Valley (subject to seasonal access, typically late May–October). Outside Sonamarg season, enjoy Doodhpathri Valley’s pristine milky stream and meadows instead.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Srinagar Local Flavours & Leisure', description: 'Explore local markets — Badshah Chowk for traditional snacks or Residency Road for pashmina/carpets — or visit Hazratbal lakeside shrine (modest dress advised). Optional Mughal garden revisit or shopping.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Checkout & Airport Drop', description: 'Breakfast and timely private drop to Srinagar Airport.', meals: 'Breakfast' }
    ]),
    activities: ['Shikara ride on Dal Lake', 'Mughal Gardens tour', 'Gulmarg day trip', 'Sonamarg or Doodhpathri day trip', 'Local market & spice shopping'],
    inclusions: BASE_INCLUSIONS,
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS,
    badge: 'Popular Saver',
    rating: 4.6,
    featured: false
  },

  // 9-10: Adventure tours
  {
    name: 'Kashmir Alpine Adventure – Rafting, Trekking & Camping',
    slug: 'kashmir-alpine-adventure-6n-7d',
    category: 'Adventure tours',
    price: 27500,
    originalPrice: 31500,
    nights: 6,
    days: 7,
    route: 'Srinagar → Pahalgam (Lidder Rafting) → Aru Trek → Gulmarg',
    shortDescription: 'Conquer glacial rapids on the Lidder, hike to a high alpine lake and camp beneath star-studded Himalayan skies.',
    description:
      'Built for active travellers who want to feel Kashmir’s raw pulse, this adventure journey combines Lidder river rafting near Pahalgam, a guided day-hike from Aru Valley toward high alpine meadows, camping under Himalayan skies and an exhilarating excursion to Gulmarg’s slopes.\n\nAll adventure activities are conducted with local professional operators using certified safety gear (life jackets, helmets and trained river guides for rafting). Standard fitness and reasonable health are expected — specific medical conditions should be shared in advance so we match difficulty levels honestly.',
    image: `${EXP}/trekking.webp`,
    images: [`${EXP}/trekking.webp`, `${EXP}/camping.webp`, `${D}/aru-valley.webp`, `${EXP}/paragliding.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '4 nights in comfortable 3★ deluxe base hotels (Srinagar & Pahalgam) + 2 nights in clean alpine tented camps with twin mattresses/quilts, common dining tent and clean dry toilet facilities (locations seasonal in Pahalgam/Aru/Baisaran belt). Standard hotel stays in place of camping available for a supplement.',
    transportDetails: 'Private SUV for transfers and approach roads to trekking trailheads; backpacks/luggage managed between base hotel and campsite with help from our crew.',
    meals: 'Breakfast & dinner on hotel nights; breakfast, packed lunch & dinner with evening tea/snacks on camping nights; hot chai/water refills on trek days.',
    itinerary: makeItinerary([
      { title: 'Arrival & Gear Briefing in Srinagar', description: 'Arrive in Srinagar and meet your adventure coordinator at your hotel for an orientation briefing, altitude overview, fitness check and safety instructions. Rent/buy any personal trekking essentials locally if needed.', meals: 'Dinner', stay: 'Srinagar (Hotel)' },
      { title: 'Drive to Pahalgam & Lidder River Rafting', description: 'Drive along the Lidder Valley to Pahalgam. Check in to your hotel, enjoy lunch on own, then head to a certified rafting operator stretch on the Lidder River for an exhilarating guided rafting session (subject to river flow, weather and operator safety clearance).', meals: 'Breakfast, Dinner', stay: 'Pahalgam (Hotel)' },
      { title: 'Trek from Aru Valley to Alpine Meadows', description: 'Transfer with local valley vehicle to Aru trailhead and begin a guided moderate day-trek of approx. 6–9 km (customised to group fitness) through pine forests and wildflower meadows with packed lunch. Camp overnight in alpine-style tented accommodation.', meals: 'Breakfast, Packed Lunch, Dinner', stay: 'Alpine Camp' },
      { title: 'Sunrise Views & Baisaran Meadow Return', description: 'Wake to panoramic snow peaks at sunrise, enjoy hot camp breakfast and trek back down via scenic meadow trails toward the Pahalgam/Baisaran belt, returning to your Pahalgam hotel for a well-earned hot shower and hearty dinner.', meals: 'Breakfast, Packed Lunch, Dinner', stay: 'Pahalgam (Hotel)' },
      { title: 'Paragliding Thrill Option & Drive to Gulmarg', description: 'Drive via Srinagar towards Gulmarg (in winter swap paragliding for snow-ski orientation & sledging session). Optional tandem paragliding experience can be scheduled in season with registered operators (paragliding fees payable directly unless selected in quote). Check in and overnight in Gulmarg.', meals: 'Breakfast, Dinner', stay: 'Gulmarg (Hotel)' },
      { title: 'Gulmarg Gondola & High Ridge Trek', description: 'Take the Gulmarg Gondola to explore higher alpine vistas (tickets optional add-on/included upgrade on request) and enjoy a guided ridge walk in summer or supervised snow walking/ski basics in winter. Evening bonfire social at hotel (if weather permits).', meals: 'Breakfast, Dinner', stay: 'Gulmarg (Hotel)' },
      { title: 'Descent & Srinagar Departure', description: 'After breakfast descend to Srinagar and transfer directly to Srinagar Airport with a camera full of adventure memories.', meals: 'Breakfast' }
    ]),
    activities: ['Lidder River white-water rafting (regulated stretch)', 'Guided Aru meadow day-trek', 'Alpine tented camping with bonfire (where permitted)', 'Tandem paragliding option (seasonal)', 'Gulmarg Gondola & ridge hiking / snow activities'],
    inclusions: BASE_INCLUSIONS.concat([
      'Certified local guide for the guided day-trek from Aru Valley',
      '1-night tented camp stay with sleeping bags/quilts & camp crew meals (2 nights camp variant also possible)',
      'Rafting session assistance arranged with licensed local operator (official river rafting fee included on selected slot during normal flow)'
    ]),
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Adventure terms: Minimum age for river rafting generally 12–14 years (set by the licensed operator on the day). Activities cancelled for safety due to river flow, lightning, blizzards or high winds are replaced with safe alternatives; refund/credit for specific operator fees follows the operator’s stated cancellation policy. Declare relevant health conditions before travel.',
    badge: 'Adventure Pick',
    rating: 4.8,
    featured: true
  },
  {
    name: 'Gulmarg Winter Snow & Ski Expedition',
    slug: 'gulmarg-winter-ski-expedition-5n-6d',
    category: 'Adventure tours',
    price: 32900,
    originalPrice: 38500,
    nights: 5,
    days: 6,
    route: 'Srinagar → Gulmarg (4 Nights Snow Stay) → Srinagar',
    shortDescription: 'Four snowy nights right in Gulmarg — learn to ski on gentle slopes, ride powder trails and cosy up by warm fireplaces.',
    description:
      'For true winter lovers, this expedition stays FOUR full nights in Gulmarg so you don’t lose a single precious slope hour to daily highway drives. Spend your days learning to ski with certified local instructors, mastering snowboarding, sledging down gentle meadows or snowshoeing through silent snow-laden fir forests.\n\nYour hotels are selected for winter comfort — effective room heating, hot water scheduling and proximity to the Gondola base area — and our team knows how to work around fresh snowfall mornings and Gondola operating windows. Perfect for first-time skiers wanting confidence on the snow.',
    image: `/images/hero/gulmarg-gondola.webp`,
    images: [`/images/hero/gulmarg-gondola.webp`, `${EXP}/skiing.webp`, `${D}/gulmarg-4.webp`, `${D}/gulmarg-3.webp`],
    hotelCategory: '4★ Premium',
    hotelInfo: '4 nights in a well-heated winter-ready resort in Gulmarg (Deluxe Winter Room category with heaters/electric blankets and resort dining — avoids long morning commutes to the snow!) + 1 comfortable winter-ready night in Srinagar (convenient for early departure or houseboat warmth).',
    transportDetails: '4×4 / Snow-ready SUV (Innova/Fortuner as snow conditions dictate, chains & driver snow expertise) for Srinagar–Gulmarg–Srinagar transfers; local walking/pony transfers within Gulmarg meadow subject to snow depth.',
    meals: 'Daily breakfast & hearty hot dinner at hotels/resorts (MAP basis); evening hot chocolate/Kahwa welcome at Gulmarg resort.',
    itinerary: makeItinerary([
      { title: 'Srinagar Arrival & Winter Houseboat/Hotel Evening', description: 'Arrive in Srinagar in winter wonderland light. Transfer to your warm Srinagar hotel, enjoy hot Kahwa and evening stroll at Dal Lake (or arrange a houseboat option — enquire in advance for heated winter houseboats).', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Journey to Gulmarg & First Snow Play', description: 'Head up to Gulmarg in your snow-ready vehicle, marvelling at snow-laden deodars. Check in to your heated resort and spend the afternoon enjoying your first snow walks, snowman building and sledging near open meadows.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Beginner Ski Lesson Day 1', description: 'Morning session with a certified ski instructor on designated beginner slopes in Gulmarg (half/full-day group ski lesson & standard ski gear rental INCLUDED — confirm skill level in advance so we reserve the right batch). Afternoon free to rest or play in the snow.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Gondola Snow Views & Ski Day 2', description: 'Another day on the snow! Use the morning for your included Ski Lesson Day 2 or self-practice on gentle slopes. Take a scenic Gondola ride (Phase 1 ticket included on working operating days, weather permitting) to admire breathtaking snow-covered Pir Panjal vistas from Kongdori.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Free Snow Day in Gulmarg & Return to Srinagar', description: 'Morning at leisure in Gulmarg to revisit your favourite snow spot or opt for a snowmobile ride (booked at official stands on direct cost basis). In the afternoon descend to Srinagar and check into your Srinagar hotel.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Departure from Winter Wonderland', description: 'Breakfast at hotel and timely private transfer to Srinagar Airport for your flight home.', meals: 'Breakfast' }
    ]),
    activities: ['Certified beginner ski lessons (2 half/full-day sessions)', 'Standard ski equipment rental for lessons', 'Gulmarg Gondola Phase 1 ride (weather permitting)', 'Sledging & snowman fun', 'Optional snowmobile ride (direct booking)', 'Snowforest photography'],
    inclusions: BASE_INCLUSIONS.concat([
      '4 nights accommodation in Gulmarg in heated rooms (incl. heating & basic room heating charges)',
      '2 beginner ski lessons with certified local instructor (standard duration as scheduled by ski school)',
      'Standard ski & boot hire for the included lesson sessions',
      'Gulmarg Gondola Phase 1 ticket per person (subject to official availability & weather opening)'
    ]),
    exclusions: BASE_EXCLUSIONS.concat([
      'Personal winter ski clothing hire (waterproof jackets, snow pants, gloves, goggles — can be hired in Gulmarg locally)',
      'Ski lift passes beyond those listed in inclusions'
    ]),
    terms: STANDARD_TERMS + '\n- Winter travel: Heavy snowfall is magical but can temporarily delay highway opening or Gondola operations for safety. Keep flexible buffer time before international/morning flights when travelling in peak winter (late Dec–Feb). Waterproof winter footwear is strongly advised and can be rented in Gulmarg.',
    badge: 'Winter Favourite',
    rating: 4.9,
    featured: true
  },

  // 11-12: Group tours
  {
    name: 'Fixed Departure Kashmir Group Tour – Best of the Valley',
    slug: 'fixed-departure-kashmir-group-6n-7d',
    category: 'Group tours',
    price: 24900,
    originalPrice: 29900,
    nights: 6,
    days: 7,
    route: 'Srinagar → Gulmarg → Pahalgam → Sonamarg → Srinagar',
    shortDescription: 'Sociable, well-organised fixed departures with like-minded travellers, a dedicated trip captain and all must-see valleys.',
    description:
      'Ideal for solo travellers, friends, couples or senior citizens who enjoy the camaraderie of a small group and the value of shared costs. Travel on our scheduled fixed departures in a comfortable Toyota Innova Crysta / Tempo Traveller (coach size matched to group size) accompanied by our experienced trip captain.\n\nHighlights include Srinagar Mughal Gardens and Shikara ride, a full day in Gulmarg, Pahalgam’s scenic valleys, and Sonamarg during the seasonal window. Group dinners give you a chance to share stories over hot Kashmiri meals while twin-sharing rooms ensure friendly and economical arrangements. Single-room supplements are available for solo travellers wanting privacy.',
    image: `${D}/aru-valley.webp`,
    images: [`${D}/aru-valley.webp`, `${D}/gulmarg-2.webp`, `${D}/pahalgam-3.webp`, `/images/destinations/dal-lake-2.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: 'Selected 3★ deluxe hotels in Srinagar, Pahalgam and Sonamarg base/Srinagar return on double/triple sharing as selected in booking. Solo travellers booking without a companion are paired with another same-gender traveller in twin rooms when possible, or offered a guaranteed single-room option at clear supplement rates in advance (guaranteed twin sharing without forced triple sharing unless specifically opted).',
    transportDetails: 'Shared group sightseeing and airport arrival/departure transfers on fixed timings by AC Innova Crysta or AC/Non-AC Tempo Traveller (depending on group strength) with experienced driver and trip coordinator.',
    meals: 'Daily breakfast & dinner (MAP basis) on fixed group menu (pure vegetarian menu always available on advance request).',
    itinerary: makeItinerary([
      { title: 'Group Arrival in Srinagar & Welcome Meet', description: 'Arrive at Srinagar Airport and join the scheduled group transfer window to the hotel (specific airport pickup windows announced with departure confirmation). Check in and join a friendly welcome briefing and group introduction over Kashmiri Kahwa.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Group Gulmarg Day – Gondola & Meadows', description: 'Board the group vehicle for Gulmarg. Explore meadows together, share tips for Gondola tickets (or avail pre-arranged group Gondola tickets if selected on booking) and enjoy plenty of photo stops. Evening dinner with fellow travellers.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Sonamarg Valley of Glaciers (Seasonal)', description: 'Day excursion toward Sonamarg and the Sindh Valley through Ganderbal’s green hills (subject to seasonal road opening; in winter replaced by Doodhpathri Valley excursion). Enjoy group time by mountain streams.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Srinagar Gardens & Shikara Social Cruise', description: 'Visit Nishat & Shalimar Mughal Gardens in the morning and later enjoy a wonderful group Shikara ride on Dal Lake (multiple shikaras cruising side-by-side so everyone gets the view). Evening shopping time.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Off to Pahalgam – The Shepherd’s Valley', description: 'Check out and drive to Pahalgam with photo stops at saffron fields and Avantipora heritage ruins en route. Check in to your Pahalgam hotel and unwind by the Lidder.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Pahalgam Valleys & Leisure Evening', description: 'Group outing via local sightseeing coordination to Betaab/Aru viewpoints (local union cab charges direct unless group add-on chosen), returning for a relaxed group farewell dinner in Pahalgam.', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Group Departure to Srinagar Airport', description: 'Drive back from Pahalgam to Srinagar Airport in our group vehicle at a pre-planned schedule (allow ~3 hrs before departure for standard morning window; custom private transfers for specific flight times available on request).', meals: 'Breakfast' }
    ]),
    activities: ['Gulmarg group excursion', 'Sonamarg or Doodhpathri group trip', 'Group Shikara ride on Dal Lake', 'Mughal Gardens tour', 'Pahalgam valley sightseeing'],
    inclusions: ['6 nights accommodation in 3★ deluxe hotels on twin-sharing basis', 'Daily breakfast & dinner (MAP) on set group menus', 'All transfers & sightseeing by shared AC Tempo Traveller/Innova on group schedule', '1-hour group Shikara ride on Dal Lake', 'Experienced trip coordinator for the group', 'Airport transfers on scheduled group flight windows'],
    exclusions: [...BASE_EXCLUSIONS, 'Airport transfers outside fixed group windows (private transfer on nominal extra charge)', 'Pony & local union vehicle charges'],
    terms: STANDARD_TERMS + '\n- Group tour specifics: Group packages operate on confirmed departure dates and minimum participation thresholds — if a departure ever needs to be moved or merged, you are informed well in advance with alternative dates or full refund of booking advances. Because fixed departures follow a shared schedule, punctuality at daily meet-up times is appreciated by all guests.',
    badge: 'Fixed Departure',
    rating: 4.7,
    featured: true
  },
  {
    name: 'Friends & Offbeat Group Expedition – Gurez & Srinagar (7N/8D)',
    slug: 'friends-offbeat-group-gurez-7n-8d',
    category: 'Group tours',
    price: 31500,
    originalPrice: 36900,
    nights: 7,
    days: 8,
    route: 'Srinagar → Gulmarg → Dawar (Gurez Valley) → Srinagar',
    shortDescription: 'A rare group adventure into Gurez’s pyramid peaks plus Gulmarg and Srinagar — perfect for adventure-loving friend squads.',
    description:
      'For groups who have seen the usual hill stations and crave real frontier beauty, this group expedition pairs Kashmir’s best-loved mountain playground (Gulmarg) with the raw frontier magic of Gurez Valley. Cross the dramatic Razdan Pass when mountain conditions allow and wake up facing the iconic Habba Khatoon peak and the churning Kishanganga River.\n\nAccommodation in Gurez is authentic and simple rather than five-star — cosy homestays and basic-to-standard guesthouses with hearty local food and warm Kangri/bukhari hospitality. That’s part of the charm! Groups travel in sturdy SUVs/Innova Crystas suited to mountain roads and are guided with honest pre-trip briefings on connectivity and facilities.',
    image: `${D}/gurez-valley-2.webp`,
    images: [`${D}/gurez-valley-2.webp`, `${D}/gurez-valley.webp`, `${D}/bangus-valley-2.webp`, `${D}/dal-lake.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '3 nights in 3★ deluxe hotels in Srinagar, 2 nights in a quality heated Srinagar-base hotel OR Gulmarg hotel per final routing, and 2 nights in pre-vetted simple tourist guesthouses/homestays in Dawar, Gurez Valley (clean double/triple rooms, basic attached/shared bathrooms depending on property — clearly confirmed with photos/details before booking).',
    transportDetails: 'Strong mountain-spec Innova Crysta or SUV with an experienced Gurez-route driver for the Razdan Pass stretch and all group transfers.',
    meals: 'Daily breakfast & hot dinner (MAP); simple, nourishing home-style North Kashmiri meals in Gurez homestays; packed lunches during long mountain pass stretches.',
    itinerary: makeItinerary([
      { title: 'Squad Reunion in Srinagar', description: 'Arrive at Srinagar Airport and gather with your group at the hotel. Unwind with an evening Shikara ride on Dal Lake.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Gulmarg Adventure Day', description: 'Day trip to Gulmarg — soak in alpine meadows, Gondola views and snowy slopes (seasonal). Return to Srinagar for group dinner and Gurez expedition briefing.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Into the Frontier: Cross Razdan Pass to Gurez', description: 'Depart early after breakfast, drive via Bandipora along Wular Lake’s scenic periphery and climb to Razdan Pass (approx. 3,300 m) before descending to Dawar in Gurez Valley. Check in to your pre-arranged guesthouse/homestay. Dinner and rest.', meals: 'Breakfast, Dinner', stay: 'Gurez Valley (Dawar)' },
      { title: 'Habba Khatoon Views & Kishanganga Magic', description: 'Full day exploring Dawar’s surroundings, photo stops with the pyramid silhouette of Habba Khatoon Peak, riverside walks beside the turquoise Kishanganga River and interactions with local village life (with respectful local etiquette).', meals: 'Breakfast, Dinner', stay: 'Gurez Valley (Dawar)' },
      { title: 'Return Journey from Gurez to Bandipora / Srinagar', description: 'Slow morning in Gurez for those last mountain photos before driving back across Razdan Pass (weather and road permitting) to Srinagar via Bandipora. Reach Srinagar hotel by evening.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Yusmarg or Doodhpathri Meadow Day', description: 'A relaxed group day out to Doodhpathri Valley — lush rolling hills and milky streams perfect for group picnics and fun photos after the long mountain drives of the previous days.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Mughal Gardens, Craft Souvenirs & Free Evening', description: 'Leisurely morning visit to Shalimar Bagh and shopping time for pashmina shawls, papier-mâché keepsakes, saffron and walnuts on official verified stores.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Departure & Squad Memories', description: 'Group transfer to Srinagar Airport after breakfast. End of a rare and unforgettable mountain trip!', meals: 'Breakfast' }
    ]),
    activities: ['Crossing scenic Razdan Pass', 'Habba Khatoon Peak viewpoints', 'Kishanganga riverside walks', 'Log-house village photography', 'Gulmarg day trip', 'Doodhpathri meadow picnic'],
    inclusions: BASE_INCLUSIONS.concat(['2 nights accommodation in pre-vetted guesthouses/homestays in Gurez (simple clean category)', 'Experienced mountain-driver for Razdan Pass']),
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Gurez-specific advisories: Gurez Valley is accessible only in season (generally late May/June–October). Inner-line permits or local registration at check-posts for specific points (such as further Tulail stretches) may be required from valid government photo ID — carry original Aadhaar/passport or accepted valid ID for all group members. Connectivity (network/internet) and electricity in Gurez can be intermittent; carry power banks and inform family of planned offline windows. If Razdan Pass closes due to weather, we substitute equivalent days in Sonamarg (if open) or Doodhpathri/Yusmarg with full transparency.',
    badge: 'Offbeat Group',
    rating: 4.8,
    featured: false
  },

  // 13-14: Customized tours
  {
    name: 'Design Your Own Kashmir – Private Customized Holiday',
    slug: 'design-your-own-kashmir-custom-5n-6d',
    category: 'Customized tours',
    price: 29900,
    originalPrice: undefined,
    nights: 5,
    days: 6,
    route: 'Fully Tailored Around You · Srinagar Base or Multi-Destination',
    shortDescription: 'Tell us your dates, pace, dream stays and must-see spots — our local experts craft a 100% private holiday just for you.',
    description:
      'No fixed templates. No compulsory shopping stops. No strangers on your itinerary. Our “Design Your Own Kashmir” package is a starting framework for a completely private trip tailored to how you love to travel — whether that is slow honeymoon mornings, an elderly-parent-friendly gentle itinerary, travelling with toddlers, photography sunrises, Kashmiri food trails or remote offbeat meadows.\n\nThe price shown is a realistic starting reference for a 5-night / 6-day tailor-made trip on 3★ Deluxe accommodation with private Sedan and MAP meals; your final price is custom-calculated per night based on your chosen hotels, dates, destinations and extra experiences and shared in a clear, itemised proposal. Below is a popular sample blueprint — we edit every single line to your wishes.',
    image: `${D}/bangus-valley-3.webp`,
    images: [`${D}/bangus-valley-3.webp`, `${D}/kokernag-2.webp`, `${D}/doodhpathri.webp`, `/images/hero/dal-shikaras.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: 'Flexible choice: Standard 3★, Deluxe 4★, Premium 5★, Heritage Boutique Stays, Luxury Chalets or Houseboats in Srinagar, Gulmarg, Pahalgam, Sonamarg (seasonal), Gurez/Dawar homestays (seasonal) or boutique stays near Doodhpathri. You approve the exact hotel list & room categories before confirming.',
    transportDetails: 'Private vehicle of your choice — AC Sedan, Innova, Innova Crysta, Fortuner/SUV, Tempo Traveller or Force Urbania Luxury van. You decide daily timings, rest stops and whether you want a dedicated local driver-guide.',
    meals: 'Completely customisable: CP (breakfast only), MAP (breakfast & dinner) or EP (room only) plan depending on whether you prefer exploring local cafés and Wazwan restaurants on your own.',
    itinerary: makeItinerary([
      { title: 'Day 1 (Sample) – Flexible Arrival & Your First Lake View', description: 'Custom airport pickup at your flight time. We set the pace according to your energy — from an immediate sunset Shikara ride to checking straight into your room for a nap, or heading straight to Pahalgam/Gulmarg if your flight lands early.', meals: 'Custom (Breakfast / Dinner options)', stay: 'Your chosen location' },
      { title: 'Day 2 (Sample) – Signature Sights or Offbeat Secrets', description: 'Choose a classic Mughal Gardens + Old City heritage tour, or venture offbeat to Doodhpathri, Yusmarg, Manasbal Lake or Wular Lake with a local expert who knows quiet picnic spots.', meals: 'Customizable', stay: 'Your chosen hotel' },
      { title: 'Day 3 (Sample) – Gulmarg Your Way', description: 'Spend as many nights in Gulmarg as you like (0, 1 or 2 nights). Pre-book Gondola tickets together to avoid queues, plan skiing lessons, or simply enjoy a meadow resort’s balcony with hot coffee.', meals: 'Customizable', stay: 'Gulmarg / Srinagar (your choice)' },
      { title: 'Day 4 (Sample) – Pahalgam by the Lidder', description: 'Head to Pahalgam for 1–2 nights or a slow day excursion. Add horse riding, Lidder rafting, Betaab/Aru exploration or an afternoon fishing session (permit arranged in advance).', meals: 'Customizable', stay: 'Pahalgam / Srinagar (your choice)' },
      { title: 'Day 5 (Sample) – Special Interest Experiences', description: 'This day is all yours: Kashmiri cooking/Kahwa experience, saffron & pashmina craft trail, photography sunrise shoot, Sufi shrine architecture tour, or the seasonal adventure of Gurez/Bangus on longer custom trips.', meals: 'Customizable', stay: 'Srinagar / chosen resort' },
      { title: 'Day 6 (Sample) – Relaxed Departure or Late Checkout Plan', description: 'Tailored departure transfer timed precisely to your flight schedule. Late checkout or extra nights in Srinagar added seamlessly if you wish to linger longer.', meals: 'Customizable' }
    ]),
    activities: ['100% personalised itinerary design', 'Choice of hotel category & specific hotels', 'Choice of private vehicle class', 'Custom food & dining preferences (Jain, vegan, halal, kids’ meals)', 'Optional photography, wellness, craft & adventure experiences'],
    inclusions: BASE_INCLUSIONS,
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Customization process: Once you submit an enquiry, a specialist contact you on WhatsApp/email to understand your group size, dates and preferences and send a no-obligation custom quote. The sample itinerary on this page is illustrative; the day count and hotel stays of your booked trip are customised to your final approved itinerary and days count adjusted as agreed.',
    badge: 'Tailor-Made',
    rating: 4.9,
    featured: true
  },
  {
    name: 'Offbeat Kashmir Tailored Journey – Bangus, Doodhpathri & Gurez',
    slug: 'offbeat-kashmir-bangus-gurez-8n-9d',
    category: 'Customized tours',
    price: 48500,
    originalPrice: 55900,
    nights: 8,
    days: 9,
    route: 'Srinagar → Doodhpathri → Yusmarg → Gurez → Bangus → Srinagar',
    shortDescription: 'Nine days into Kashmir’s hidden emerald meadows — crafted for photographers, slow travellers and repeat visitors.',
    description:
      'If you have already ticked off Gulmarg and Pahalgam — or simply believe paradise hides away from the crowds — this 8-night tailor-made journey is your dream. Explore the rounded green hills of Doodhpathri, the cedar-cool solitude of Yusmarg, the dramatic Habba Khatoon peak and log villages of Gurez Valley, and the breathtaking wide meadows of Bangus.\n\nBecause mountain weather and guesthouse availability in remote valleys change quickly, every departure of this offbeat circuit is curated individually with our senior Kashmir operations planner. We include honest expectations about stays, road timings and food, and back you up with local ground support in Kupwara and Bandipora.',
    image: `${D}/bangus-valley.webp`,
    images: [`${D}/bangus-valley.webp`, `${D}/yusmarg.webp`, `${D}/gurez-valley-2.webp`, `${D}/doodhpathri-2.webp`],
    hotelCategory: 'Boutique / Homestay Mix',
    hotelInfo: 'A thoughtfully mixed combination: 3–4 nights in comfortable 3★ deluxe/boutique hotels in Srinagar + 2 nights in Dawar (Gurez) tourist guesthouse/homestay + 2 nights in Bangus/Kupwara area pre-vetted local guesthouse, homestay or seasonal camp cottage depending on preferred comfort and confirmed availability (shared explicitly in written quote).',
    transportDetails: 'Private SUV or Toyota Innova Crysta suitable for Kupwara and Razdan Pass mountain roads throughout all 9 days.',
    meals: 'Breakfast & dinner on hotel/guesthouse nights (MAP); home-cooked local meals arranged on meadow/homestay days (veg/non-veg options).',
    itinerary: makeItinerary([
      { title: 'Arrive in Srinagar – Rest & Local Craft Stroll', description: 'Private pickup from Srinagar Airport and check-in to your comfortable Srinagar hotel. Gentle evening walk along Dal Lake to get a first feel for Kashmir.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Doodhpathri – Day Among Milky Streams', description: 'Drive via Budgam & Khan Sahib to Doodhpathri (~2 hours). Spend 4–5 relaxed hours walking the rolling green slopes and listening to the Dudh Ganga stream before returning to Srinagar.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Yusmarg Meadows & Nilnag Trail', description: 'Drive to Yusmarg meadow and enjoy a guided pony or walking excursion partway into the deodar forest toward Nilnag Lake (full lake walk optional for fit travellers). Return to Srinagar in the evening.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Journey Over Razdan Pass to Gurez (Seasonal)', description: 'Early departure via Bandipora along Wular’s scenic northern horizon, climbing Razdan Pass to descend into Gurez Valley. Check in to your Dawar guesthouse and enjoy a peaceful evening along the Kishanganga.', meals: 'Breakfast, Dinner', stay: 'Dawar, Gurez Valley' },
      { title: 'Gurez Culture & Habba Khatoon Light', description: 'Full day to absorb Gurez’s beauty: morning and afternoon photography of Habba Khatoon Peak, walks through traditional timber villages and quiet riverbank moments (optional extended stretch toward Tulail viewpoint subject to permits & road conditions).', meals: 'Breakfast, Dinner', stay: 'Dawar, Gurez Valley' },
      { title: 'Gurez to Bangus via Lolab / Kupwara Scenic Roads', description: 'Return over Razdan Pass to Bandipora/Kupwara region and continue via local mountain roads toward Bangus Valley. Drive times depend on which access road is open and best maintained — your driver follows current local guidance.', meals: 'Breakfast, Dinner', stay: 'Bangus area (Guesthouse/Camp cottage)' },
      { title: 'Bodh Bangus & Lokut Bangus Meadows', description: 'Immersive full day in Bangus Valley — wide Bodh Bangus meadows, pine-rimmed valleys, streams and pastoral life. Breathe air that feels untouched by the world.', meals: 'Breakfast, Dinner', stay: 'Bangus area' },
      { title: 'Return to Srinagar & Farewell Houseboat/Shikara Evening', description: 'Drive back to Srinagar (allow approx. 5 hours with breaks, conditions dependent). Spend your last Kashmir night relaxing at your hotel or opt for a luxury houseboat upgrade on request.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Departure from Srinagar', description: 'Breakfast and private transfer to Srinagar Airport.', meals: 'Breakfast' }
    ]),
    activities: ['Doodhpathri meadow exploration', 'Yusmarg Nilnag trail', 'Razdan Pass & Gurez cultural immersion', 'Habba Khatoon Peak photography', 'Bodh & Lokut Bangus meadow exploration'],
    inclusions: [...BASE_INCLUSIONS, 'Homestay/guesthouse stays on offbeat nights (as specified in final confirmation)', 'Experienced mountain-route driver & local coordination support'],
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS + '\n- Remote-area candid expectations: Gurez and Bangus are true offbeat mountain regions with simple infrastructure — hot water may be bucket/solar-dependent in basic guesthouses, mobile data can be weak or absent, and ATMs are few (carry sufficient cash). Visits operate strictly when roads, passes and seasonal camps are officially accessible.',
    badge: 'Offbeat Signature',
    rating: 4.9,
    featured: true
  },

  // 15-16: Weekend packages
  {
    name: 'Srinagar & Gulmarg Long Weekend Escape (3N/4D)',
    slug: 'srinagar-gulmarg-weekend-3n-4d',
    category: 'Weekend packages',
    price: 14500,
    originalPrice: 17200,
    nights: 3,
    days: 4,
    route: 'Srinagar (2N) → Gulmarg (1N)',
    shortDescription: 'Fly in Friday, fly home Monday refreshed — two nights in Srinagar and a snow-meadow night up in Gulmarg.',
    description:
      'Got just a weekend plus one leave day? Make every hour count with this compact 3-night/4-day escape designed around late-night Friday arrivals and Monday departures. Two comfortable nights in Srinagar give you Dal Lake shikaras and Mughal gardens; one night in Gulmarg means you wake up high on the mountain right near the Gondola station while day-trippers are still on the highway.',
    image: `/images/hero/gulmarg-gondola.webp`,
    images: [`/images/hero/gulmarg-gondola.webp`, `${D}/mughal-gardens.webp`, `${D}/dal-lake-2.webp`, `${D}/gulmarg-2.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '2 nights in a comfortable 3★ Deluxe hotel in Srinagar (Dal Lake approach/city location) and 1 night in a warm, well-reviewed Deluxe hotel/resort in Gulmarg (breakfast hall & room heating).',
    transportDetails: 'Private AC Sedan for airport transfers and sightseeing transfers to/from Gulmarg (compact luggage recommended for weekend trips).',
    meals: 'Daily breakfast & dinner (MAP basis) at hotels.',
    itinerary: makeItinerary([
      { title: 'Quick Arrival & Shikara Sunset', description: 'Arrive in Srinagar and meet your pre-booked cab. Check in and refresh, then head straight to Dal Lake for a relaxing 1-hour Shikara ride and evening Kahwa by the water.', meals: 'Dinner', stay: 'Srinagar' },
      { title: 'Mughal Gardens & Scenic Drive Up to Gulmarg', description: 'Morning visit to Nishat & Shalimar Gardens and Hazratbal shore (time permitting), then drive up to Gulmarg in the afternoon. Check in and stroll the meadow at sunset as golden light hits the Pir Panjal peaks.', meals: 'Breakfast, Dinner', stay: 'Gulmarg' },
      { title: 'Morning Gondola Magic & Return to Srinagar', description: 'Head out early to catch the morning Gondola window (pre-booked tickets can be added!) — beat crowds and view Apharwat/Kongdori alpine grandeur (weather permitting). Descend to Srinagar for a relaxed final shopping evening.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Coffee by Dal Lake & Airport Transfer', description: 'Breakfast at your hotel and private transfer to Srinagar Airport for your homeward flight.', meals: 'Breakfast' }
    ]),
    activities: ['Sunset Shikara ride', 'Mughal Gardens morning visit', 'Overnight in Gulmarg', 'Gulmarg Gondola outing', 'Boulevard Road shopping'],
    inclusions: BASE_INCLUSIONS.concat(['1-hour Shikara ride on Dal Lake']),
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS,
    badge: 'Weekend Escape',
    rating: 4.7,
    featured: false
  },
  {
    name: 'Pahalgam & Srinagar Weekend Rejuvenation (3N/4D)',
    slug: 'pahalgam-srinagar-weekend-3n-4d',
    category: 'Weekend packages',
    price: 13900,
    originalPrice: 16800,
    nights: 3,
    days: 4,
    route: 'Srinagar (1N) → Pahalgam (2N)',
    shortDescription: 'Trade office deadlines for river melodies — two slow nights on the Lidder River with a relaxed Srinagar day.',
    description:
      'If what you need most is rest, river sounds and clean mountain air, spend two whole nights in Pahalgam instead of racing around multiple valleys. Wake up to deodar forests, take slow walks along the Lidder, visit Betaab or Aru at your own pace, and finish with one lovely Srinagar evening on Dal Lake.',
    image: `${D}/betaab-valley-3.webp`,
    images: [`${D}/betaab-valley-3.webp`, `${D}/pahalgam-2.webp`, `${D}/aru-valley.webp`, `${D}/kokernag.webp`],
    hotelCategory: '3★ Deluxe',
    hotelInfo: '1 night in Srinagar in a well-reviewed 3★ Deluxe hotel and 2 nights in a riverside-located 3★ Deluxe resort/hotel in Pahalgam with mountain-view dining options.',
    transportDetails: 'Private AC Sedan from Srinagar Airport to Pahalgam and return, plus local Srinagar transfer and Pahalgam outer-town sightseeing coordination.',
    meals: 'Daily breakfast & dinner (MAP basis) at your hotels/resorts.',
    itinerary: makeItinerary([
      { title: 'Airport Pickup & Drive to Pahalgam by the Lidder', description: 'Arrive in Srinagar and drive directly to Pahalgam via Pampore saffron fields (~2.5–3 hrs). Settle into your riverside-side resort and unwind with evening tea beside the flowing Lidder River.', meals: 'Dinner', stay: 'Pahalgam' },
      { title: 'Slow Day in Aru & Betaab Valleys', description: 'After a relaxed breakfast explore Betaab Valley’s meadow & boulders and Aru Valley’s wide horse pastures with pre-arranged local sightseeing coordination. Return for an evening bonfire/tea by the resort garden (where available).', meals: 'Breakfast, Dinner', stay: 'Pahalgam' },
      { title: 'Pahalgam Morning Walk & Srinagar Lakeside Night', description: 'Enjoy a slow morning walk on Pahalgam’s pine trails before driving back to Srinagar in the afternoon. Check into your Srinagar hotel and enjoy a complimentary sunset Shikara ride on Dal Lake.', meals: 'Breakfast, Dinner', stay: 'Srinagar' },
      { title: 'Mughal Garden Morning (Optional) & Departure', description: 'Early birds can squeeze in a quick photo stroll at nearby gardens before heading to Srinagar Airport for departure.', meals: 'Breakfast' }
    ]),
    activities: ['Betaab Valley visit', 'Aru Valley horse meadow visit', 'Lidder Riverwalks', 'Shikara sunset cruise in Srinagar'],
    inclusions: BASE_INCLUSIONS.concat(['1-hour sunset Shikara ride on Dal Lake']),
    exclusions: BASE_EXCLUSIONS,
    terms: STANDARD_TERMS,
    badge: 'Relaxing Break',
    rating: 4.7,
    featured: false
  }
];
