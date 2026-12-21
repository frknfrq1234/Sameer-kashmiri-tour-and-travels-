import type { DatabaseSync } from 'node:sqlite';

export interface BlogSection {
  heading: string;
  paragraphs: string[];
  image?: string;
  imageAlt?: string;
}

export interface SeedBlogPost {
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  coverImage: string;
  readMinutes: number;
  publishedDate: string;
  author: string;
  intro: string;
  sections: BlogSection[];
  tips: string[];
  faqs: { q: string; a: string }[];
  tags: string[];
  featured: boolean;
}

export const SEED_BLOG_POSTS: SeedBlogPost[] = [
  {
    title: 'First Time in Kashmir? A Practical 5N/6D Itinerary That Never Feels Rushed',
    slug: 'first-time-kashmir-5n-6d-practical-itinerary',
    category: 'Itineraries & Planning',
    excerpt:
      'Srinagar, Gulmarg and Pahalgam form the classic golden triangle of Kashmir. Here is how to pace six days so you enjoy shikara sunsets, Gondola views and pine forests without exhausting road hours.',
    coverImage: '/images/hero/pahalgam-valley.webp',
    readMinutes: 8,
    publishedDate: '2026-12-10',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'When travellers ask us for their very first Kashmir plan, our honest advice is simple: do not try to “finish” Kashmir in five days. Srinagar, Gulmarg and Pahalgam are three distinct moods of the Valley — water and gardens, snow and meadows, pine and river. Give each one breathing room.',
    sections: [
      {
        heading: 'Days 1 & 2: Arrive in Srinagar and Let the Valley Slow You Down',
        paragraphs: [
          'Land at Sheikh ul-Alam International Airport (Srinagar) where the surrounding mountains themselves announce that you have arrived somewhere special. Check into your hotel or deluxe houseboat, rest for an hour, and then take a one-hour sunset shikara ride on Dal Lake — the water is usually calmer toward evening and the Pir Panjal mountains glow behind the houseboats.',
          'Reserve your second day for Srinagar’s heritage: Nishat Bagh and Shalimar Bagh along Dal Lake’s eastern shore (go in the morning to beat tour crowds), Shankaracharya Hill (modest dress and security protocols at the entrance are routine; climbing the steps is easy for most people), and a stroll through Boulevard Road’s handicraft shops. If you are travelling between roughly late March and mid-April, ask your planner whether the Tulip Garden bloom window has opened.'
        ],
        image: '/images/hero/dal-sunset.webp',
        imageAlt: 'Shikaras on Dal Lake at sunset in Srinagar'
      },
      {
        heading: 'Day 3: Srinagar to Gulmarg (Approx. 50–55 km)',
        paragraphs: [
          'The drive from Srinagar to Gulmarg usually takes around 1.5 to 2.5 hours depending on traffic and season — always allow extra buffer in heavy snow. Gulmarg’s star is the Gulmarg Gondola, operated in two phases up Mount Apharwat. Phase I takes you to Kongdoori; Phase II climbs higher into alpine snowfields and runs only when weather and wind allow.',
          'Tickets are best booked online in advance on the official Gondola booking portal because on-the-spot weekend slots sell out quickly in peak season. Dress in layers, keep sunglasses handy against snow glare and wear shoes with rubber soles.'
        ],
        image: '/images/hero/gulmarg-gondola.webp',
        imageAlt: 'Gulmarg Gondola cabins rising over snowy mountain slopes'
      },
      {
        heading: 'Days 4, 5 & 6: Pahalgam’s Pine Valleys, Lidder River and Departure',
        paragraphs: [
          'After breakfast, drive down from Gulmarg and eastward to Pahalgam via Anantnag (about 5 to 6 hours total including photo and lunch breaks). On arrival, stretch your legs along the Lidder River or visit one of Pahalgam’s riverside cafés with a cup of Kashmiri noon chai.',
          'Reserve Day 5 for local sightseeing. Remember one of Kashmir’s best-known practical rules: outside/private tourist vehicles are generally not permitted for inner valley excursions to Aru, Betaab Valley and Chandanwari — visitors hire local Pahalgam union taxis (or registered local cabs booked via tour operators). We help arrange pre-agreed local sightseeing so you are never negotiating under pressure.',
          'On Day 6, keep 4.5 to 5 hours for the road journey from Pahalgam back to Srinagar Airport, plus 2 hours before flight departure — mountain roads have security checks and occasional traffic holds. A late-morning or afternoon flight home is far gentler than a very early 6 AM departure.'
        ],
        image: '/images/destinations/betaab-valley-2.webp',
        imageAlt: 'Clear Lidder River water flowing through Betaab Valley boulders near Pahalgam'
      }
    ],
    tips: [
      'Pre-book Gondola tickets on official dates as soon as your dates are firm.',
      'Keep hotel changes to two bases (e.g. 2N Srinagar, 1N Gulmarg, 2N Pahalgam or 3N Srinagar + 2N Pahalgam) rather than unpacking every night.',
      'Carry physical photocopies and digital photos of IDs — hotel check-ins and permit checkpoints require valid government photo ID.',
      'Budget for local union taxis and pony rides separately unless specifically included in your package.'
    ],
    faqs: [
      { q: 'Should I stay on a houseboat or a hotel in Srinagar?', a: 'Both! A good mix for 5N/6D is 1 night on a clean deluxe houseboat (for the unique experience) and remaining nights in a comfortable hotel with uninterrupted water heating and easy road access. We confirm specific houseboat names before you pay.' },
      { q: 'Can seniors do this itinerary comfortably?', a: 'Yes. Skip steep climbs or use palanquin/sedan chair services where available (Shankaracharya Hill has steep steps, so travellers with knee or heart issues can enjoy Nishat/Shalimar and Harwan instead). Inform us of mobility needs when booking.' }
    ],
    tags: ['Kashmir itinerary', '5N 6D', 'Srinagar', 'Gulmarg', 'Pahalgam', 'First time Kashmir'],
    featured: true
  },
  {
    title: 'Understanding Kashmir’s Local Taxi Union Rules (So You Travel Without Surprises)',
    slug: 'kashmir-local-taxi-union-rules-explained',
    category: 'Travel Smart',
    excerpt:
      'Why can’t your Srinagar cab drive straight into Betaab Valley or Aru? Here is a clear, honest guide to how local union taxis and pony operators work in Pahalgam, Sonamarg and Gulmarg.',
    coverImage: '/images/destinations/pahalgam-3.webp',
    readMinutes: 6,
    publishedDate: '2026-12-05',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Almost every first-time visitor to Kashmir is surprised by one rule: your main transfer cab from Srinagar can take you all the way to your hotel in Pahalgam, Sonamarg or Gulmarg — but local sightseeing to certain famous valleys must be done in local union taxis.',
    sections: [
      {
        heading: 'Where Local Union Taxis Apply',
        paragraphs: [
          'In Pahalgam, the local Taxi Union regulates sightseeing trips to Aru Valley, Betaab Valley, Chandanwari and routes combining Baisaran/Hajjan Meadows. Outside vehicles generally cannot take tourists to these specific points. You can often hire a non-AC or AC union cab for fixed routes or a combined sightseeing rate (bargaining politely is normal, and fixed board rates are displayed near the taxi stands).',
          'In Sonamarg, tourist transfers run to the main town, while local union taxis operate trips toward Thajiwas Glacier base, Zero Point (when open and accessible) and points along the Zojila route where season permits. Pony services are commonly used for the final stretch toward glaciers.',
          'In Gulmarg, local union cars or pony services connect the parking/main stand to specific meadow points, Gulmarg Golf Course, Khilanmarg and outer viewpoints — routes vary seasonally depending on snow clearance.'
        ]
      },
      {
        heading: 'Pony Rides, Palkis and Porters — Fair Expectations',
        paragraphs: [
          'Ponies are a traditional and practical way to reach spots like Baisaran Valley in Pahalgam or Khilanmarg meadows in Gulmarg when slushy snow or soft trails limit vehicles. Always agree on the exact destination point and total return price (and pony-man waiting time) before mounting. Ask whether the rate is per pony, per person or per round-trip — clarity up front prevents misunderstanding later.',
          'Treat pony handlers and guides with kindness — most come from mountain village families for whom tourist seasons are their main livelihood. Avoid haggling aggressively over tiny amounts, and always follow safety instructions on steep trails.'
        ]
      },
      {
        heading: 'How We Handle Local Sightseeing for Our Guests',
        paragraphs: [
          'When SAMEER KASHMIRI TOUR & TRAVELS builds your itinerary, we mark local union taxi and pony arrangements clearly under Inclusions or Exclusions — never hidden in fine print. We can pre-book reliable local registered taxis for you at agreed group rates or help you hire at the union stand on the spot if you prefer to pay directly.'
        ]
      }
    ],
    tips: [
      'Confirm whether local sightseeing is included before booking any Kashmir package — “transfer only” is very different from “sightseeing included”.',
      'Start Aru or Betaab trips early in peak May–June and December–January mornings when union taxi queues build up.',
      'Keep small cash notes for pony rides, entry tickets, local snacks and tea stalls.',
      'Never pay extra fees to strangers who claim your driver can bypass union rules — it can end in delays and disputes.'
    ],
    faqs: [
      { q: 'Are union taxi rates fixed or negotiable?', a: 'Official boards publish standard rates, while group packages and off-route combinations can vary with season and duration. Always confirm the final total for your specific list of points in writing before departure.' }
    ],
    tags: ['Kashmir taxi rules', 'Pahalgam local sightseeing', 'Gulmarg taxi', 'Sonamarg transport'],
    featured: true
  },
  {
    title: 'Gulmarg Gondola Guide: Phases, Weather, Tickets and What to Wear',
    slug: 'gulmarg-gondola-guide-phases-weather-tips',
    category: 'Destinations Deep Dive',
    excerpt:
      'From Kongdoori’s cedar forests to Apharwat’s high snowfields — a practical guide to planning your Gulmarg Gondola day, booking official tickets and dressing for sudden mountain weather.',
    coverImage: '/images/destinations/gulmarg-2.webp',
    readMinutes: 7,
    publishedDate: '2026-11-28',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Few rides in Asia match the drama of the Gulmarg Gondola. Rising from the meadows of Gulmarg (around 2,650 m) past dense fir and conifer slopes up toward Apharwat Peak, it transforms a summer picnic day into a snow adventure and a winter trip into a mountaineer’s playground.',
    sections: [
      {
        heading: 'Phase I and Phase II: Knowing the Difference',
        paragraphs: [
          'Phase I runs from Gulmarg to Kongdoori (around 3,080 m). It is wider, family-friendly and surrounded by open bowls where beginners try skiing, snow scooters run (seasonally) and visitors enjoy warm cups of chai with snow views.',
          'Phase II continues from Kongdoori up toward Apharwat Peak (~3,980 m). This high-altitude sector brings breathtaking Himalayan panoramas and deep snow, but it is more sensitive to wind, cloud and blizzard conditions — on some days Phase I runs normally while Phase II remains suspended for safety.'
        ],
        image: '/images/destinations/gulmarg-3.webp',
        imageAlt: 'Snow-covered alpine meadow landscape in Gulmarg'
      },
      {
        heading: 'Tickets, Timing and Weather Reality',
        paragraphs: [
          'Always buy tickets through official Gondola channels (the official Gulmarg Gondola booking website/app) or let your registered tour operator secure them under your details. Beware of unofficial sellers promising “VIP cable jump” or unrealistic packages.',
          'Choose an early-morning slot when possible: skies above Apharwat are usually clearer before afternoon clouds roll in, and wind often picks up later in the day. Keep a flexible half-day buffer and never schedule a tight flight departure on the same afternoon as a high mountain excursion.'
        ]
      }
    ],
    tips: [
      'At ~3,980 m on Phase II, oxygen is thinner — walk slowly and avoid running if you are not used to altitude.',
      'Waterproof boots or rented gum boots with gaiters make walking in snow ten times more enjoyable than soaked sneakers.',
      'UV rays reflect strongly off snow — sunglasses (or ski goggles in snowfall) and SPF sunscreen are essentials, not luxuries.'
    ],
    faqs: [
      { q: 'Is skiing possible on a one-day Gulmarg visit?', a: 'You can try beginner snow slopes or short snow sledging, but proper skiing lessons take at least a couple of half-days. Dedicated ski packages work best with 3–4 nights in Gulmarg.' }
    ],
    tags: ['Gulmarg Gondola', 'Kongdoori', 'Apharwat', 'Gulmarg snow', 'Skiing Gulmarg'],
    featured: true
  },
  {
    title: 'Beyond Srinagar: 7 Offbeat Valleys Where Kashmir Whispers',
    slug: 'offbeat-kashmir-doodhpathri-yusmarg-gurez-bangus',
    category: 'Offbeat Kashmir',
    excerpt:
      'Doodhpathri’s milky streams, Yusmarg’s dense firs, Gurez’s logwood villages and Bangus’s rolling horseshoe meadows — a practical guide to Kashmir’s quieter treasures.',
    coverImage: '/images/destinations/doodhpathri-2.webp',
    readMinutes: 9,
    publishedDate: '2026-11-18',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Srinagar’s gardens and Gulmarg’s slopes are famous for good reason, but Kashmir also has valleys where pine scent hangs in cold air, wooden koshur homes lean against hillsides and you can hear your own footsteps. Here are seven places our local team loves — along with realistic travel advice.',
    sections: [
      {
        heading: 'Doodhpathri & Yusmarg — Lush Meadows Within Day-Trip Reach',
        paragraphs: [
          'Doodhpathri (“Valley of Milk”) lies in Budgam district, roughly 40–45 km from Srinagar. Named — according to local tradition — after a Sufi saint’s legend of milk-flowing spring water, its Shaliganga River foams white over boulders beside wide, gently rolling meadows. Roads in the last stretch can be rough; comfortable SUVs or sturdy local cabs make it easier.',
          'Yusmarg (also Yusmarg meadow valley), further south-west in Budgam, is a calm plateau ringed by tall pine trees with the Doodhganga stream running nearby and Nilnag lake reachable on foot or horseback. Both make wonderful relaxed day trips — picnic lunch, walking, photography and early return.'
        ],
        image: '/images/destinations/yusmarg-3.webp',
        imageAlt: 'Green pine-fringed meadow slopes at Yusmarg in Kashmir'
      },
      {
        heading: 'Kokernag, Verinag & Aharbal — Springs, Chinar Gardens and Waterfalls',
        paragraphs: [
          'South Kashmir rewards travellers who venture beyond Pahalgam. Kokernag is celebrated for its natural spring flowing through an old botanical garden, and its bottled mineral water heritage. Verinag holds one of Kashmir’s loveliest Mughal garden settings — an octagonal stone spring basin built under Emperor Jahangir, believed to be the source of the Jehlum river at this point.',
          'Aharbal’s river gorge, fed by the Vishav river, plunges over a dramatic cliff amid thick conifer forest and is one of Kashmir’s most photogenic waterfalls (reach its base viewpoints carefully in wet weather — rocks are slippery).'
        ]
      },
      {
        heading: 'Gurez & Bangus — High-Altitude Raw Beauty',
        paragraphs: [
          'Gurez Valley, north beyond the Razdan Pass, feels like stepping into another century. Timber-and-stone log houses, the Habba Khatoon peak towering over the Kishenganga River and the warm Dardic-Shina-speaking culture of villages like Dawar and Izmarg make it extraordinary. Budget 1–2 nights minimum, prepare for basic guesthouse stays and limited mobile network, and check Razdan Pass road status before departure (usually accessible roughly May/June to October).',
          'Bangus Valley (in Kupwara district) is a sweeping horseshoe-shaped alpine meadow about 40 km from Kupwara town, surrounded by fir forests and used seasonally by nomadic Gujjar and Bakarwal pastoralists. Access involves winding, partially unpaved roads — visit in good weather, ideally in an SUV with an experienced local driver, and respect fragile meadow ecosystems by taking all plastic back.'
        ],
        image: '/images/destinations/bangus-valley-2.webp',
        imageAlt: 'Unbroken green alpine meadows at Bangus Valley'
      }
    ],
    tips: [
      'Fuel up your tank in Srinagar, Kupwara, Bandipora or Baramulla before heading into Gurez or Bangus.',
      'Download offline maps — mobile internet fades fast beyond Razdan Pass and deep valleys.',
      'Stay on marked trails and avoid driving on wet meadow grass.',
      'Carry basic medicines and warm jackets even in July for Gurez nights.'
    ],
    faqs: [
      { q: 'Are permits needed for Gurez Valley?', a: 'Indian citizens generally travel freely on the Bandipora–Dawar road today without inner-line permits, but local authorities may require ID checks at checkpoints. Foreign nationals should check current official travel rules with their tour operator before planning.' }
    ],
    tags: ['Offbeat Kashmir', 'Gurez Valley', 'Bangus Valley', 'Doodhpathri', 'Yusmarg', 'Aharbal'],
    featured: true
  },
  {
    title: 'Shikara Mornings and Houseboat Nights: How to Choose Your Dal Lake Experience',
    slug: 'shikara-houseboat-dal-lake-guide',
    category: 'Experiences',
    excerpt:
      'From wooden houseboats on calm backwaters to floating vegetable markets and chinar reflections — what to expect on Dal Lake and how to avoid common tourist traps.',
    coverImage: '/images/hero/dal-shikaras.webp',
    readMinutes: 6,
    publishedDate: '2026-11-10',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'There is a moment on Dal Lake — just after sunrise when mist rises off the water and kingfishers skim past carved houseboats — that explains why Persian poets called Kashmir paradise. If you choose your boat and operator wisely, it becomes the memory you carry home longest.',
    sections: [
      {
        heading: 'Houseboats vs Hotels on Land',
        paragraphs: [
          'Deluxe houseboats on Dal Lake are fixed on the water — they do not sail — and are moored along quieter canals and gulfs away from Boulevard Road traffic. Most feature carved walnut-wood sitting rooms, bedrooms with en-suite bathrooms, a front sun-deck and staff who cook fresh meals. Transfer between the ghat and your houseboat is done by small shikara boat included in standard houseboat stay arrangements.',
          'Stay one or two nights on a houseboat to soak up the romance, especially for honeymoons or families with older kids. If you travel with very young babies, elderly travellers with mobility difficulties stepping in/out of shikaras, or prefer being right next to shopping streets, lakeside hotels or hotels near Lal Chowk are more convenient.'
        ]
      },
      {
        heading: 'Shikara Cruises & Evening Etiquette',
        paragraphs: [
          'Standard shikara cruises last about one hour (longer half-day cruises or moonlit rides can also be arranged) and follow regulated per-boat tariffs posted by the local shikara association. Hire from official ghats or have your hotel/tour operator call a trusted shikara fellow — that way you enjoy the calm ride without repeated mid-lake stops to floating shops unless you actually want to browse walnut-wood carvings or saffron.',
          'Even if you are only taking a shikara ride, keep phones secure (wrist straps help!). Life jackets are usually available on board — request them for children.'
        ],
        image: '/images/hero/dal-night-blue.webp',
        imageAlt: 'Blue-hour reflections and houseboats along Dal Lake'
      }
    ],
    tips: [
      'Carry minimal heavy luggage onto houseboats — keep overnight bags light so loading shikaras is easy.',
      'Ask about electric vs traditional heating during winter months — both can be warm if run well, and heaters cost varies seasonally (confirm whether heating surcharge applies in winter!).',
      'Saffron and dry-fruit purchases are best made at reputable licensed shops (look for quality grade, GI tag for Kashmiri saffron when available, and sealed packs) rather than impulse buys from passing boats.'
    ],
    faqs: [
      { q: 'Are houseboats warm in December and January?', a: 'Good houseboats use bukhari heaters, room blowers or electric heaters and heavy quilts. In our winter bookings we always verify heating arrangements and confirm with travellers whether seasonal heating charges are included.' }
    ],
    tags: ['Dal Lake', 'Shikara ride', 'Houseboat stay', 'Srinagar experiences'],
    featured: false
  },
  {
    title: 'A Food Lover’s Trail Through Kashmir: Kahwa, Wazwan and Where to Taste It',
    slug: 'kashmiri-food-guide-kahwa-wazwan-nan-chai',
    category: 'Food & Culture',
    excerpt:
      'From pink salt tea (noon chai) and saffron Kahwa to the ceremonial wazwan and gentle yoghurt-based Yakhni — what to eat in Kashmir and how to order with confidence.',
    coverImage: '/images/about/ctabout.webp',
    readMinutes: 6,
    publishedDate: '2026-10-28',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Kashmiri food is shaped by cold winters, orchard fruit, saffron fields and centuries of Persian, Central Asian and Indian culinary conversation. Spice profiles lean toward fennel, dry ginger, cardamom, cinnamon and saffron rather than heavy chilli heat — making many dishes surprisingly gentle and aromatic.',
    sections: [
      {
        heading: 'The Two Beloved Drinks: Noon Chai and Kahwa',
        paragraphs: [
          'Noon Chai (salt tea / pink tea) is brewed green tea leaves for a long time with baking soda until it turns rosy pink, then simmered with milk and a pinch of salt, and finished with crushed almonds and pistachios. It is savoury rather than sweet — don’t be surprised on your first sip!',
          'Kahwa is an amber-green tea infused with saffron strands, cardamom and cinnamon, garnished generously with slivered almonds and walnuts. Ordering Kahwa beside a Dal Lake window on a chilly afternoon is a non-negotiable Kashmir ritual.'
        ]
      },
      {
        heading: 'Signature Dishes Worth Ordering',
        paragraphs: [
          'For non-vegetarians, classic Kashmiri dishes include Rogan Josh (aromatic slow-cooked mutton curry), Gushtaba (velvety pounded meat balls in a yoghurt gravy, traditionally the signature closing savoury dish of a Wazwan meal), Rista (meatballs in red gravy) and Tabak Maaz (succulent lamb ribs simmered then shallow-fried until crisp).',
          'Vegetarians eat wonderfully well too: Dum Aloo (baby potatoes simmered in a spiced yoghurt-and-fennel gravy), Haakh (leafy collard greens braised gently with mustard oil and ginger — simple, fresh and comforting) and Rajma (red kidney beans cooked in rich local style). And try Modur Pulao (fragrant sweet pulao studded with fried nuts and saffron) as an occasional treat.',
          'A Wazwan is a full multi-course ceremonial feast traditionally served to guests — best experienced either as a pre-booked smaller tasting platter at a respected Kashmiri restaurant or at a proper feast arranged for a group (portions are generous, so share platters rather than over-ordering!).'
        ]
      },
      {
        heading: 'Breakfast Breads and Bakeries',
        paragraphs: [
          'Srinagar’s kandur (local bakeries) wake up early! Try warm lavasa or girda bread with butter and noon chai, soft layered sheermal with Kahwa, or crisp kulcha biscuits in the afternoon. Picking up fresh bakery items before a long drive to Sonamarg or Gurez is a classic local habit.'
        ]
      }
    ],
    tips: [
      'For Jain or pure-vegetarian meals (without onion and garlic), tell your restaurant in advance — Kashmiri Yakhni and some curries use asafoetida/hing or onion bases, so specific notice helps kitchens prepare cleanly.',
      'Sample saffron itself in small tasting amounts (saffron-infused milk or Kahwa) — a little goes a long way.',
      'Drink bottled or properly filtered water when travelling to smaller towns.'
    ],
    faqs: [
      { q: 'Is Kashmiri food very spicy?', a: 'Most traditional Kashmiri dishes are richly flavoured with spices and aromatics like fennel, ginger and saffron rather than extreme chilli heat. However, ask for mild preparation when dining with children or sensitive stomachs.' }
    ],
    tags: ['Kashmiri food', 'Kahwa', 'Wazwan', 'Noon Chai', 'Rogan Josh'],
    featured: false
  },
  {
    title: 'Kashmir in Four Seasons: Blossoms, Meadows, Chinar Gold and Snow',
    slug: 'kashmir-in-four-seasons-month-by-month-guide',
    category: 'Seasonal Planning',
    excerpt:
      'Tulips in spring, cool green meadows in summer, apricot colours in autumn and waist-deep snow in winter — find the Kashmir season that matches your heart.',
    coverImage: '/images/experiences/tulips.webp',
    readMinutes: 7,
    publishedDate: '2026-10-15',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Kashmir does not have just one “best season”. Instead it reinvents itself four times a year — and travellers often come back three times to meet its three completely different personalities. Choosing the right month is the first step to loving your trip.',
    sections: [
      {
        heading: 'Spring (March to May): Almond Blossom, Tulips and Mughal Gardens',
        paragraphs: [
          'March can still be crisp and rainy with snow patches in Gulmarg, while April brings almond blossoms, cherry blossoms and the famous Tulip Garden bloom along Dal Lake’s foothills (exact opening dates depend on the blooming cycle — typically late March to mid-April). Expect daytime highs comfortably cool-to-mild and chilly nights early on.',
          'Pack layers, a light rain/wind jacket and shoes that handle wet pathways.'
        ]
      },
      {
        heading: 'Summer (June to August): Green Valleys and Long Sunlit Days',
        paragraphs: [
          'June, July and early August are peak family holidays — all main valleys including Pahalgam, Sonamarg and Gulmarg are green and generally accessible. Higher meadows like Bangus and trails around Thajiwas are at their liveliest. This is also peak crowds season: book hotels 3–5 weeks ahead for good rooms and smooth airport transfers.'
        ]
      },
      {
        heading: 'Autumn (September to Mid-November): Crisp Air and Burning Chinar',
        paragraphs: [
          'Late September through October sees clear blue skies, harvest of apples and walnuts, and golden-crimson chinar leaves carpeting Mughal Gardens and old avenues (peak chinar colour is usually October). For photographers, this is many locals’ favourite month.',
          'Gurez and Bangus remain pleasant into early October before autumn chills deepen; high passes close later with first big snows.'
        ],
        image: '/images/destinations/mughal-gardens.webp',
        imageAlt: 'Terraced Mughal garden avenues and fountains in Srinagar'
      },
      {
        heading: 'Winter (Late November to February): Snowfall, Gondolas and Glow of Bukharis',
        paragraphs: [
          'December to February brings genuine Himalayan snow. Gulmarg becomes one of Asia’s premier ski and snow destinations, and Srinagar itself occasionally turns white overnight. Expect sub-zero nights (January is coldest), cosy heating, slow drives and magical white mornings. Note that Gurez, Bangus and high passes like Zojila close to regular tourist vehicles once heavy snows arrive.'
        ]
      }
    ],
    tips: [
      'During Chillai Kalan (the 40-day harshest winter window starting around 21 December), keep extra flexibility for snow-related flight or road delays.',
      'In monsoon-like heavy rain spells (occasional summer/cloudburst events), never insist on driving mountain roads during official advisories.',
      'Shoulder months like late September and early April offer a wonderful balance of weather and lighter crowds.'
    ],
    faqs: [
      { q: 'Can we see snow on a March or April trip?', a: 'In Gulmarg you can often still find snow on higher Gondola levels (Kongdoori and above) well into spring depending on that winter’s snowpack, though valley towns bloom green below.' }
    ],
    tags: ['Best time Kashmir', 'Kashmir seasons', 'Tulip garden', 'Chinar autumn', 'Winter snow Kashmir'],
    featured: false
  },
  {
    title: 'Honeymoon in Kashmir: Intimate Moments and Practical Comforts',
    slug: 'honeymoon-kashmir-tips-houseboat-and-snow',
    category: 'Honeymoon',
    excerpt:
      'Plan a romantic Kashmir honeymoon without awkward surprises — private shikara cruises, candlelight-style dinners, mountain-view rooms and how to pace romance with adventure.',
    coverImage: '/images/packages/honeymoon-snow.webp',
    readMinutes: 6,
    publishedDate: '2026-10-05',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Kashmir has inspired lovers and poets for centuries — Sufi mystics, Mughal emperors and modern honeymooners alike. A great Kashmir honeymoon is less about doing everything and more about choosing the right rooms, quiet locations and little thoughtful touches.',
    sections: [
      {
        heading: 'Build Your Trip Around Three Romantic Bases',
        paragraphs: [
          'We recommend at least 5 to 6 nights so your honeymoon never feels like a bus tour. Spend 2 nights in Srinagar (one night in a cosy deluxe houseboat, one in a premium hotel — or both nights on a private houseboat if you love quiet water), 1 night in Gulmarg overlooking meadows/snow and 2 nights beside the Lidder River in Pahalgam.',
          'Ask for upgraded room categories explicitly: mountain-facing rooms or rooms with private sit-out balconies are worth far more on a honeymoon than generic standard rooms facing a parking lane.'
        ]
      },
      {
        heading: 'Little Touches That Make It Special',
        paragraphs: [
          'Arrange a private decorated shikara (often styled with a small floral heart arrangement by your planner) at sunset with soft Kahwa or tea served on board. In Gulmarg or Pahalgam, a short private meadow picnic — packed hot snacks, blankets and Kahwa thermos — beats crowded bazaars every time.',
          'For dinner, good resorts and heritage stays can arrange special set menus or private table settings when pre-booked (confirm any candlelight/dinner setup charges transparently in your quote — small setup fees are normal).'
        ],
        image: '/images/packages/luxury-houseboat.webp',
        imageAlt: 'Classic carved cedar houseboats on Dal Lake'
      }
    ],
    tips: [
      'Include wedding or anniversary note in your booking enquiry so our team can coordinate complimentary honeymoon cake arrangements where properties offer them (never guaranteed until hotel confirms!).',
      'If you marry in December–February, honeymoon rooms with modern room heaters/central heating are non-negotiable — book 4★ Premium or above for extra comfort.',
      'Leave at least one completely free afternoon with no itinerary so you can simply watch clouds move over the mountains together.'
    ],
    faqs: [
      { q: 'Do we need proof of marriage for honeymoon packages?', a: 'No official marriage certificate is needed to book a holiday — you simply travel with valid government photo IDs like Aadhaar, Passport or Voter ID required by hotels at check-in.' }
    ],
    tags: ['Kashmir honeymoon', 'Couples Kashmir', 'Romantic Kashmir', 'Houseboat honeymoon'],
    featured: false
  },
  {
    title: 'Travelling to Kashmir with Kids and Senior Parents: A Gentle, Thoughtful Guide',
    slug: 'kashmir-family-travel-seniors-kids-guide',
    category: 'Family Travel',
    excerpt:
      'Altitude, temperatures, long road transfers and unmissable meadow breaks — practical wisdom for families travelling with grandparents and little ones.',
    coverImage: '/images/packages/family-meadow.webp',
    readMinutes: 6,
    publishedDate: '2026-09-22',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Kashmir is one of India’s most heartwarming family destinations — gentle enough for slow grandparents and wide open enough for energetic children. The secret is designing your days around comfort rather than checklists.',
    sections: [
      {
        heading: 'Altitude and Pace for Seniors',
        paragraphs: [
          'Most of your trip happens between 1,600 m (Srinagar ~1,585 m) and 2,700 m (Gulmarg ~2,650 m). These altitudes are comfortable for most healthy seniors, though visitors with heart or respiratory conditions should consult their doctor before travel and avoid exertion on arrival day.',
          'Avoid hotel hopping every night: staying three nights in Srinagar and using Gulmarg/Sonamarg day trips (or just one night in Gulmarg and two in Pahalgam) minimises packing stress. Choose hotels with lifts or ground-floor rooms — always mention “ground floor / low-floor room for elders” in Special Requirements.'
        ]
      },
      {
        heading: 'Keeping Little Ones Happy and Warm',
        paragraphs: [
          'Children love simple things in Kashmir: riding a shikara through floating markets, feeding ducks on lake edges, ponies in meadows and making snowballs at Kongdoori. Pack snacks children know (their tummies adjust better to familiar snacks during road days), keep hand sanitiser and basic fever/cough medication handy, and never let children play in icy river currents.',
          'In winter, waterproof gloves, woollen socks (pack spares!), thermals and layered jackets protect kids far better than one bulky heavy coat.'
        ]
      }
    ],
    tips: [
      'Carry all regular prescription medicines in original packaging plus a doctor’s note if needed.',
      'Use Innova Crysta or roomy MPV for families — extra space prevents motion discomfort and luggage clutter.',
      'Avoid tight fixed-timing itineraries for activities after a long valley drive.'
    ],
    faqs: [
      { q: 'Are baby strollers practical in Srinagar gardens?', a: 'Many Mughal Gardens have wide paved paths where strollers roll fine, while Shankaracharya Hill steps and cobbled old-city alleys are better with a baby carrier.' }
    ],
    tags: ['Kashmir family package', 'Kashmir with kids', 'Kashmir senior citizens'],
    featured: false
  },
  {
    title: 'Cultural Courtesies & Responsible Travel in Kashmir: A Traveller’s Etiquette Guide',
    slug: 'kashmir-culture-etiquette-responsible-travel',
    category: 'Responsible Travel',
    excerpt:
      'Kashmiris are famously generous hosts (mehmaan-nawaazi). Return that warmth by understanding local customs, religious etiquette, dress suggestions and how to travel lightly.',
    coverImage: '/images/about/valley-vista.webp',
    readMinutes: 5,
    publishedDate: '2026-09-10',
    author: 'Team Sameer Kashmiri Tour & Travels',
    intro:
      'Few things stay with travellers more than Kashmiri hospitality — a warm kahwa, a shopkeeper offering tea, a driver remembering your child’s favourite biscuit. Experiencing Kashmir deeply also means travelling with respect for its culture, faith and fragile environment.',
    sections: [
      {
        heading: 'Visiting Mosques, Shrines and Temples',
        paragraphs: [
          'Kashmir’s Sufi shrines — such as Hazratbal Mosque on Dal Lake’s northwestern bank, Khanqah-e-Moula (Shah-e-Hamdan’s shrine on the Jhelum bank in old Srinagar) and the Dargah of Sheikh Noor-ud-din Wali (Nund Rishi) at Charar-i-Sharief in Budgam district — are peaceful places of living worship. Dress modestly (shoulders and knees covered); women carry a light headscarf. Remove shoes at the shoe-keeping counters before entering, keep voices low, avoid visiting prayer halls during busy congregational prayers if unsure of access, and ask before photographing worshippers or interiors.',
          'At active Hindu temples such as Shankaracharya on Shankaracharya Hill, expect routine security checks, limited carrying of bags/cameras inside security zones and respectful behaviour in queues; modest clothing is advised. At Martand Sun Temple’s open archaeological ruins in Anantnag district you can walk freely among the ancient carved colonnades and pond courtyard. Smoking and alcohol consumption are strictly inappropriate near all religious sites.'
        ]
      },
      {
        heading: 'Shopping Smartly & Supporting Local Craftsmen',
        paragraphs: [
          'Kashmir’s handicrafts — Pashmina and kani shawls, papier-mâché boxes and ornaments, walnut wood carving, sozni embroidery and Kashmiri carpets — carry real artistry. Learn the difference between pure Pashmina and blended wool shawls; hand-embroidered sozni takes months of fine needlework and is priced accordingly. Never believe exaggerated “100% pure antique museum piece for 20% of the price” sales pitches.',
          'Shop at cooperative societies, government emporiums (Government Arts Emporium in Srinagar) or well-reviewed family craft workshops where pricing is transparent, and enjoy chatting with artisans — most love explaining their craft.'
        ]
      },
      {
        heading: 'Keep Paradise Clean',
        paragraphs: [
          'Carry a reusable water bottle or refill pack at hotels instead of leaving dozens of plastic bottles behind. Keep plastic wrappers off meadows like Doodhpathri, Bangus and Aru — fragile alpine grasslands take decades to recover from damage. Be considerate of drone use: drones are heavily restricted near airports (Srinagar Airport lies close to city/fly zones), military installations, shrines and security checkpoints — always verify current official permission rules rather than flying casually.'
        ]
      }
    ],
    tips: [
      'Carry a light shawl or scarf even in summer — useful for sun protection and modest attire at shrines.',
      'Ask permission before photographing local villagers, especially in Gurez and Bangus.',
      'Follow your driver’s advice respectfully at security checkpoints — keep seatbelts on and IDs handy.'
    ],
    faqs: [
      { q: 'What currency and payments are used?', a: 'Indian Rupees (₹) are the currency. UPI (GPay, PhonePe, Paytm) is widely accepted in Srinagar, Gulmarg and Pahalgam hotels and shops, while small stalls, pony men and remote areas like Gurez mostly prefer cash.' }
    ],
    tags: ['Kashmir etiquette', 'Kashmir culture', 'Responsible tourism Kashmir', 'Pashmina shopping'],
    featured: false
  }
];

export function seedBlogPosts(db: DatabaseSync) {
  const count = (db.prepare('SELECT COUNT(*) AS c FROM blog_posts').get() as { c: number }).c;
  if (count > 0) return;
  const stmt = db.prepare(`
    INSERT INTO blog_posts (
      title, slug, category, excerpt, cover_image, read_minutes, published_date, author,
      intro, sections, tips, faqs, tags, featured, enabled
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);
  for (const p of SEED_BLOG_POSTS) {
    stmt.run(
      p.title,
      p.slug,
      p.category,
      p.excerpt,
      p.coverImage,
      p.readMinutes,
      p.publishedDate,
      p.author,
      p.intro,
      JSON.stringify(p.sections),
      JSON.stringify(p.tips),
      JSON.stringify(p.faqs),
      JSON.stringify(p.tags),
      p.featured ? 1 : 0
    );
  }
}
