export interface SeedDestination {
  name: string;
  slug: string;
  region: string;
  tagline: string;
  shortDescription: string;
  description: string;
  image: string;
  gallery: string[];
  bestTime: string;
  duration: string;
  distanceInfo: string;
  altitude: string;
  attractions: string[];
  activities: string[];
  featured: boolean;
  sortOrder: number;
}

const D = '/images/destinations';

export const SEED_DESTINATIONS: SeedDestination[] = [
  {
    name: 'Srinagar',
    slug: 'srinagar',
    region: 'Central Kashmir',
    tagline: 'The summer heart of Kashmir — lakes, gardens and timeless neighbourhoods',
    shortDescription: 'Glide past lotus gardens on Dal Lake, wander Mughal terraces and sip warm noon chai in the old city of Srinagar.',
    description:
      'Srinagar is where most Kashmir journeys begin and fall in love with the valley. Framed by the Zabarwan hills and threaded by the Jhelum River, the city pairs mirror-still lakes and carved cedar houseboats with bustling bazaars, papier-mâché workshops and fragrant spice lanes. Early mornings on Dal Lake belong to mist, kingfishers and the quiet paddle of a shikara; evenings come alive along Boulevard Road as saffron Kahwa steam rises from local cafés.\n\nBeyond the postcard views, Srinagar rewards slow exploration. The terraced Mughal gardens unfold below the hills, the wooden latticework of downtown shrines reflects centuries of craftsmanship, and the floating vegetable market reveals everyday life on water. With Srinagar International Airport (SXR) connecting directly to major Indian cities, it makes an effortless and atmospheric base for day trips in every direction.',
    image: `${D}/srinagar.webp`,
    gallery: [`${D}/srinagar.webp`, `${D}/srinagar-2.webp`, `${D}/srinagar-3.webp`, `${D}/srinagar-4.webp`],
    bestTime: 'April to October for gardens, shikaras and pleasant days; December to February for snow-dusted rooftops, misty mornings and cosy houseboats.',
    duration: '2–3 days ideal (can also serve as your multi-day base)',
    distanceInfo: 'City base · Sheikh ul-Alam International Airport (SXR) is approx. 12 km from Dal Lake (~30–40 min).',
    altitude: 'Approx. 1,600 m',
    attractions: ['Dal Lake & Shikaras', 'Mughal Gardens (Shalimar & Nishat)', 'Shankaracharya Temple hilltop view', 'Hazratbal Shrine on the northern shore', 'Dawn Floating Vegetable Market', 'Old City wooden heritage & Jama Masjid surroundings'],
    activities: ['Shikara ride at sunrise or sunset', 'Overnight on a deluxe houseboat', 'Mughal garden walk', 'Old bazaar & craft exploration', 'Kahwa tasting and local Wazwan food trails', 'Photography of lotus gardens and houseboats'],
    featured: true,
    sortOrder: 1
  },
  {
    name: 'Gulmarg',
    slug: 'gulmarg',
    region: 'North Kashmir',
    tagline: 'Meadow of Flowers by summer, powder-snow paradise by winter',
    shortDescription: 'Ride Asia’s famous high-altitude Gondola over deodar slopes into a world of snow peaks, wildflowers and wide open meadows.',
    description:
      'Cradled at roughly 2,650 metres in Baramulla district, Gulmarg shifts personalities with the seasons — and both are unforgettable. From late spring to monsoon, rolling grasslands bloom with wildflowers beneath the Pir Panjal range, horses graze beside wooden huts and views stretch toward Nanga Parbat on exceptionally clear days. Come December, thick Himalayan snow turns Gulmarg into India’s premier skiing and snow-holiday resort.\n\nThe Gulmarg Gondola is the star experience, climbing from the meadow base to Kongdori (Phase 1) and onward toward Apharwat (Phase 2) for sweeping alpine panoramas. Whether you want beginner ski lessons, snowball fights with family, quiet walks through fir forests or a leisurely round on its renowned mountain golf meadow in summer, our local team plans timings carefully around Gondola operating slots and weather.',
    image: `${D}/gulmarg.webp`,
    gallery: [`${D}/gulmarg.webp`, `${D}/gulmarg-2.webp`, `${D}/gulmarg-3.webp`, `${D}/gulmarg-4.webp`],
    bestTime: 'December to March for snow, skiing and sledging; late April to June for green meadows, wildflowers and gentler temperatures.',
    duration: '2–3 days (at least 1–2 nights recommended)',
    distanceInfo: 'Approx. 52 km from Srinagar · around 1.5–2 hours by road (longer during snowfall).',
    altitude: 'Approx. 2,650 m (Apharwat higher via Gondola)',
    attractions: ['Gulmarg Gondola (Kongdori & Apharwat phases)', 'Alpather Lake via meadow trail', 'Khilanmarg meadow viewpoint', 'St. Mary’s Church in the pines', 'Shiv (Maharani) Temple', 'Gulmarg high-altitude meadow golf course'],
    activities: ['Gondola sightseeing ride', 'Skiing and beginner snowboarding lessons (winter)', 'Sledging and snow play', 'Pony rides across meadows', 'Trekking to Alpather or Khilanmarg', 'Summer golf & nature walks'],
    featured: true,
    sortOrder: 2
  },
  {
    name: 'Pahalgam',
    slug: 'pahalgam',
    region: 'South Kashmir',
    tagline: 'The Valley of Shepherds on the sparkling Lidder River',
    shortDescription: 'Deodar forests, glacier-fed river beaches and horse-drawn days among alpine valleys — Pahalgam is Kashmir at its gentlest.',
    description:
      'Set along the rushing turquoise Lidder River about 90 km south of Srinagar, Pahalgam is the valley’s most welcoming riverside retreat. Pine-scented air, horses grazing along riverbanks and timber cottages create an easy rhythm for families, honeymooners and slow travellers alike. It is also a wonderful base for classic surrounding landscapes such as Betaab Valley, Aru Valley and the high meadow of Baisaran, often called Mini Switzerland.\n\nIn spring and summer the Lidder glistens under blue skies while pony trails lead through pine clearings. Winter drapes the valley in quiet white stillness and clear mountain air. Pahalgam is also an important base camp region for the seasonal Amarnath Yatra, so our planners always advise guests on seasonal travel windows, local traffic advisories and local union taxi arrangements for inner valley points.',
    image: `${D}/pahalgam.webp`,
    gallery: [`${D}/pahalgam.webp`, `${D}/pahalgam-2.webp`, `${D}/pahalgam-3.webp`, `${D}/pahalgam-4.webp`],
    bestTime: 'April to June and September to October for clear rivers and pleasant days; December to February for snowfall and winter scenery.',
    duration: '2–3 days (1–2 nights at minimum)',
    distanceInfo: 'Approx. 90 km from Srinagar · around 2.5–3 hours by road.',
    altitude: 'Approx. 2,130 m',
    attractions: ['Lidder Riverfront & pine meadows', 'Baisaran (‘Mini Switzerland’) meadow', 'Betaab Valley excursion (nearby)', 'Aru Valley trailhead (nearby)', 'Chandanwari valley point (seasonal access)', 'Mamaleshwar temple heritage site'],
    activities: ['Pony rides to meadow points (local rates apply)', 'Lidder riverbank walks and picnics', 'Seasonal white-water rafting (regulated operators)', 'Trout angling with permits', 'Day hikes into deodar forests', 'Relaxed valley photography'],
    featured: true,
    sortOrder: 3
  },
  {
    name: 'Sonamarg',
    slug: 'sonamarg',
    region: 'North Kashmir',
    tagline: 'The Meadow of Gold beneath the great Himalayan glaciers',
    shortDescription: 'Towering snow peaks, glacial streams and the trail toward Thajiwas Glacier — a dramatic alpine escape in Ganderbal district.',
    description:
      'Sonamarg — literally ‘Meadow of Gold’ — lies around 80 km north-east of Srinagar on the way toward the historic Zoji La mountain pass. Flanked by some of Kashmir’s most dramatic high peaks and fed by the Sindh River and glacial melt streams, it feels grand and untamed. On clear summer mornings the ridges around Thajiwas catch the first golden light, giving the valley its poetic name.\n\nAccess is seasonal: the road to Sonamarg generally opens from around May until October/November depending on snow, while winter snow closes higher approaches for long stretches. Visitors enjoy pony or short trekking routes toward Thajiwas Glacier’s snowfields, sledge rides on lingering snow patches in early summer, and riverside picnics along pebble banks. We always confirm road status and local transport rules before departure.',
    image: `${D}/sonamarg.webp`,
    gallery: [`${D}/sonamarg.webp`, `${D}/sonamarg-2.webp`, `${D}/sonamarg-3.webp`, `${D}/sonamarg-4.webp`],
    bestTime: 'Late May to September (June–August for fullest access; early season for snow patches). Typically closed in deep winter due to heavy snow.',
    duration: '1–2 days (popular full-day excursion from Srinagar)',
    distanceInfo: 'Approx. 80 km from Srinagar · roughly 2.5–3 hours by road (seasonal highway).',
    altitude: 'Approx. 2,730 m',
    attractions: ['Thajiwas Glacier snowfields', 'Sindh River & Nilagrad river confluence surroundings', 'Zero Point / Zoji La approach views (local seasonal vehicles)', 'High alpine meadows', 'Baltal valley direction viewpoints (seasonal)', 'Gangabal lake trekking region access'],
    activities: ['Excursion to Thajiwas Glacier', 'Pony trails along alpine meadows', 'Sledging on snow patches', 'Seasonal trout fishing with permit', 'Mountain photography', 'Guided trekking toward high-altitude lakes'],
    featured: true,
    sortOrder: 4
  },
  {
    name: 'Doodhpathri',
    slug: 'doodhpathri',
    region: 'Central Kashmir',
    tagline: 'The ‘Valley of Milk’ — silky streams and round green hills',
    shortDescription: 'An unspoilt high meadow in Budgam district where milky-white stream water winds through softly folded emerald hills.',
    description:
      'About 45–50 km from Srinagar in Budgam district, Doodhpathri gets its name from its rushing water, which churns frothy and milk-white as it tumbles over stones through wide alpine grasslands. Unlike busier resorts, Doodhpathri still feels spacious and pastoral — shepherds move flocks across the slopes, wooden shepherd huts dot distant ridges and the silence is broken mainly by running water.\n\nThe wide, gently sloping bowl of the meadow is perfect for unhurried picnics and photography, especially in late spring and summer when the grass is vivid green. Roads wind through forested ridges before opening into the meadow, and our drivers choose timing to avoid congestion on busy weekend afternoons.',
    image: `${D}/doodhpathri.webp`,
    gallery: [`${D}/doodhpathri.webp`, `${D}/doodhpathri-2.webp`, `${D}/doodhpathri-3.webp`],
    bestTime: 'May to September for lush meadows and clear stream access; April and October for quieter scenery (carry warm layers).',
    duration: 'Full-day excursion (about 2 hours on site, 5–7 hours total round trip)',
    distanceInfo: 'Approx. 45–50 km from Srinagar via Khan Sahib · around 1.5–2 hours each way on winding roads.',
    altitude: 'Approx. 2,730 m',
    attractions: ['Main Doodhpathri meadow bowl', 'Dudh Ganga (milky-white) stream rapids', 'Conifer-lined valley viewpoints', 'High pastoral slopes and shepherd huts', 'Bhimas–Nilnag direction scenic stretch'],
    activities: ['Meadow walking and picnics', 'Stream-side photography', 'Local pony rides on the meadow', 'Nature & birdwatching walks', 'Quiet relaxation away from crowds'],
    featured: true,
    sortOrder: 5
  },
  {
    name: 'Yusmarg',
    slug: 'yusmarg',
    region: 'Central Kashmir',
    tagline: 'A tranquil cedar meadow with folklore in the mountain air',
    shortDescription: 'Less crowded than Gulmarg yet equally pastoral — rolling grass, deodar groves and pony trails toward Nilnag Lake.',
    description:
      'Yusmarg (also written Yousmarg) sits roughly 47 km south-west of Srinagar in the Budgam district, surrounded by dense deodar (Himalayan cedar) forests and the Pir Panjal foothills. It is cherished by locals for its unhurried atmosphere and sweeping green pasture rather than commercial bustle. Popular folklore associates its name with Jesus in Kashmir — a beloved local legend rather than established historical fact, and one that adds a gentle layer of storytelling to the meadow.\n\nThe quiet Doodh Ganga river meanders near the pine line, while a scenic trail or pony route leads through the forest toward Nilnag Lake, a small blue mountain lake ringed by firs. Yusmarg is wonderful for travellers who have already seen the big three — Gulmarg, Pahalgam and Sonamarg — and want a peaceful, deeply Kashmiri meadow experience.',
    image: `${D}/yusmarg.webp`,
    gallery: [`${D}/yusmarg.webp`, `${D}/yusmarg-2.webp`, `${D}/yusmarg-3.webp`],
    bestTime: 'April to October for green meadows and forest walks; December to February for snow-covered pines and quiet winter picnics.',
    duration: 'Full-day outing or 1 relaxed overnight nearby',
    distanceInfo: 'Approx. 45–47 km south-west of Srinagar · around 1.5–2 hours by road.',
    altitude: 'Approx. 2,400 m',
    attractions: ['Main Yusmarg meadow', 'Nilnag Lake (forest trail/pony route)', 'Doodh Ganga riverbank', 'Sang-e-Safed valley direction meadows', 'Deodar forest clearings', 'Charar-i-Sharief shrine town (regional stop nearby)'],
    activities: ['Pony ride or hike to Nilnag Lake', 'Picnics under cedar trees', 'Photography & meadow walks', 'Local pony trails', 'Optional pairing with Charar-i-Sharief town surroundings (respectful local etiquette advised)'],
    featured: false,
    sortOrder: 6
  },
  {
    name: 'Gurez Valley',
    slug: 'gurez-valley',
    region: 'North Kashmir',
    tagline: 'Log-house villages beneath the pyramid of Habba Khatoon',
    shortDescription: 'Beyond Razdan Pass lies Gurez — turquoise Kishanganga waters, unique wooden architecture and the iconic pyramid peak.',
    description:
      'Crossing Razdan Pass into Bandipora’s northern frontier feels like entering another rhythm of Kashmir. Gurez Valley is celebrated for the dramatic pyramid silhouette of Habba Khatoon Peak, the milky-turquoise Kishanganga River rushing beside traditional double-storied timber log houses, and the distinct language and culture of its Shina-speaking residents. Dawar is the valley’s main settlement and base for travellers.\n\nTravel here is seasonal and weather-sensitive because the high mountain pass over Razdan closes during winter snowfall. When open — generally from around late May or June to October — Gurez rewards unhurried travellers with crisp mountain mornings, riverside walks and extraordinary photography. Mobile networks are limited, ATMs sparse and accommodation simple, all of which we brief our guests on honestly beforehand.',
    image: `${D}/gurez-valley.webp`,
    gallery: [`${D}/gurez-valley.webp`, `${D}/gurez-valley-2.webp`, `${D}/gurez-valley-3.webp`],
    bestTime: 'Generally late May/June to September/early October, strictly subject to Razdan Pass opening and current road advisories.',
    duration: '2–3 days recommended (Gurez deserves an overnight stay)',
    distanceInfo: 'Approx. 125 km from Srinagar via Bandipora and Razdan Pass · about 5–6 hours by road each way.',
    altitude: 'Approx. 2,400 m at Dawar (Razdan Pass higher)',
    attractions: ['Habba Khatoon Peak viewpoint', 'Kishanganga Riverbanks & rock pools', 'Traditional log-house villages of Dawar and surroundings', 'Razdan Pass scenic viewpoints (when open)', 'Tulail Valley (longer excursion, subject to local permits/access rules)'],
    activities: ['Landscape and village photography', 'Easy riverside walks', 'Cultural village strolls with local guidance', 'Stargazing on clear nights (minimal light pollution)', 'Birdwatching and nature observation'],
    featured: true,
    sortOrder: 7
  },
  {
    name: 'Bangus Valley',
    slug: 'bangus-valley',
    region: 'North Kashmir',
    tagline: 'Vast emerald grassland bowls tucked into Kupwara’s mountains',
    shortDescription: 'One of Kashmir’s grandest offbeat meadows — endless rolling grasslands ringed by dark conifers in Kupwara district.',
    description:
      'Bangus Valley in Kupwara district is an immense high-altitude pastureland composed of two main parts: Big Bangus (Bodh Bangus) and Small Bangus (Lokut Bangus). Surrounded by dense fir and pine ridges and laced by clear mountain streams, Bangus offers a scale of open meadow that feels almost Himalayan-Steppe-like in summer — wide horizons, clouds drifting low over grassland, and traditional pastoral camps.\n\nReaching Bangus involves mountain roads through Kupwara’s scenic approaches (route depends on local road conditions), making a comfortable SUV and an experienced local driver essential. Facilities on the meadow are basic and seasonal, which is precisely part of its wild appeal. We arrange verified local stay or camp coordination where available, pack water and essentials in advance, and keep itineraries flexible for mountain weather.',
    image: `${D}/bangus-valley.webp`,
    gallery: [`${D}/bangus-valley.webp`, `${D}/bangus-valley-2.webp`, `${D}/bangus-valley-3.webp`],
    bestTime: 'June to September (July and August are peak green months; nights are cold even in summer).',
    duration: '1–2 days (full-day excursion possible; overnight preferred by photographers)',
    distanceInfo: 'Approx. 120–130 km from Srinagar via Kupwara approaches · around 4.5–5.5 hours depending on route and road condition.',
    altitude: 'Approx. 2,500–2,600 m',
    attractions: ['Bodh Bangus (Big Bangus meadow bowl)', 'Lokut Bangus (Small Bangus pastureland)', 'Conifer-rimmed valley viewpoints', 'Clear mountain brooks and wooden bridges', 'Traditional pastoral camps'],
    activities: ['Wide-meadow photography', 'Gentle hiking along pasture ridges', 'Seasonal camping with pre-arranged gear (subject to availability)', 'Wildlife and bird observation from a respectful distance', 'Stargazing and sunrise meadow walks'],
    featured: false,
    sortOrder: 8
  },
  {
    name: 'Kokernag',
    slug: 'kokernag',
    region: 'South Kashmir',
    tagline: 'A spring-fed garden where crystal water never stops flowing',
    shortDescription: 'Manicured lawns, stone bridges and refreshing natural springs surrounded by Anantnag’s orchards and hills.',
    description:
      'South of Srinagar in Anantnag district, Kokernag is famous for its abundant natural freshwater spring whose clear channels branch through a terraced botanical garden of lawns, flowerbeds and green bridges. Because the water bubbles straight out of the hillsides, it stays remarkably cold and pure even on warm summer afternoons — locals fondly prize a chilled sip straight from the flow.\n\nKokernag pairs beautifully with Verinag and Achabal on a ‘Gardens & Springs’ circuit of southern Kashmir, making it an ideal relaxed half-day stop with parents, children or honeymooners who enjoy botanical beauty over strenuous hikes. In spring the trees blossom; in late autumn the chinars turn gold against emerald lawns.',
    image: `${D}/kokernag.webp`,
    gallery: [`${D}/kokernag.webp`, `${D}/kokernag-2.webp`, `${D}/kokernag-3.webp`],
    bestTime: 'March to June for blossoms and spring greenery; September to November for crisp air and autumn colours. Open much of the year.',
    duration: 'Half-day visit (1.5–3 hours on site), ideal within a 1-day springs circuit',
    distanceInfo: 'Approx. 70–75 km south of Srinagar via Anantnag · around 2–2.5 hours by road.',
    altitude: 'Approx. 2,000 m',
    attractions: ['Kokernag natural spring streams', 'Kokernag Botanical Garden terraces', 'Canal bridges and garden walkways', 'Surrounding Anantnag fruit orchards (seasonal blossoms)', 'Nearby Achabal spring garden pairing'],
    activities: ['Garden walking tours', 'Family picnics and photography', 'Combining with Verinag & Achabal on a South Kashmir day circuit', 'Birdwatching in garden canopies'],
    featured: false,
    sortOrder: 9
  },
  {
    name: 'Verinag',
    slug: 'verinag',
    region: 'South Kashmir',
    tagline: 'Where the Jhelum begins — Mughal stone arcades around a jewel-blue spring',
    shortDescription: 'An octagonal spring of extraordinary turquoise water framed by historic Mughal arches and ancient chinar trees.',
    description:
      'Verinag is celebrated in Kashmir’s geography and heritage as the source of the Jhelum River (Vitasta). At its heart lies an octagonal spring basin — its timeless stonework and arcades reflect Mughal grandeur, with the spring’s enclosure credited to Emperor Jahangir’s reign and further Mughal architectural embellishment under Shah Jahan in the seventeenth century. The water rises deep blue-green from the spring bed and remains clear through every season.\n\nWalking the shaded perimeter beneath massive chinar trees while admiring the symmetry of Mughal stone arches is both serene and photogenic. Located beyond Anantnag, Verinag combines effortlessly with Kokernag’s flowing gardens in a single leisurely day trip from Srinagar — or as an enriching cultural stop on a journey toward Pahalgam.',
    image: `${D}/verinag.webp`,
    gallery: [`${D}/verinag.webp`, `${D}/verinag-2.webp`, `${D}/verinag-3.webp`],
    bestTime: 'March to June and September to November for comfortable weather and foliage; the spring itself flows year-round.',
    duration: 'Half-day visit (1–2 hours at the spring), ideal for a 1-day heritage springs circuit',
    distanceInfo: 'Approx. 78–80 km from Srinagar near Anantnag · around 2–2.5 hours by road.',
    altitude: 'Approx. 1,870 m',
    attractions: ['Octagonal Mughal spring tank', 'Historic Mughal stone arcades and pavilion', 'Centuries-old Chinar tree avenues', 'Source channel of the Vitasta (Jhelum) River', 'Nearby Kokernag gardens (easy pairing)'],
    activities: ['Heritage and architecture photography', 'Shaded spring-side promenade walks', 'Guided heritage story-telling with our local hosts', 'Day circuit with Kokernag & Achabal'],
    featured: false,
    sortOrder: 10
  },
  {
    name: 'Aharbal',
    slug: 'aharbal',
    region: 'South Kashmir',
    tagline: 'Kashmir’s thunderous waterfall hidden in deep forest',
    shortDescription: 'Watch the Veshav River plunge through a rugged gorge in a cloud of spray, surrounded by tall pine and fir forests.',
    description:
      'Aharbal Waterfall is a dramatic force of nature on the Veshav River in the Kulgam–Shopian forest belt of southern Kashmir. Often nicknamed the ‘Niagara of Kashmir’ in local travel lore, its beauty lies in the contrast of white foaming water against dark mossy rock walls and evergreen forest. In late spring and early summer, snowmelt from the higher Pir Panjal catchments gives the cascade a thrilling volume.\n\nThe drive to Aharbal winds through rural south Kashmir villages and climbs gently into forested slopes. It suits nature lovers and photographers who enjoy a slightly rugged offbeat outing. Paths near viewpoints can be slick with spray, especially after rain — our team briefs travellers to stick to safe marked viewpoints and comfortable walking shoes.',
    image: `${D}/aharbal.webp`,
    gallery: [`${D}/aharbal.webp`, `${D}/aharbal-2.webp`, `${D}/aharbal-3.webp`],
    bestTime: 'April to October for flowing water and greener forests (peak flow in spring snowmelt and monsoon spells, weather permitting).',
    duration: 'Full-day excursion (2–3 hours at the falls and forest viewpoints)',
    distanceInfo: 'Approx. 65–75 km from Srinagar via Shopian/Kulgam approach · around 2.5–3 hours depending on route.',
    altitude: 'Approx. 2,280 m',
    attractions: ['Main Aharbal waterfall cascade', 'Veshav River rocky gorge', 'Pine and fir forest viewpoints', 'Scenic picnic clearings nearby', 'Surrounding hill meadow viewpoints'],
    activities: ['Waterfall photography (wide-angle & slow-shutter)', 'Nature and forest walks on safe trails', 'Birdwatching in surrounding woodlands', 'Family picnics at safe spots above the gorge'],
    featured: false,
    sortOrder: 11
  },
  {
    name: 'Mughal Gardens',
    slug: 'mughal-gardens',
    region: 'Central Kashmir',
    tagline: 'Terraced water gardens inspired by Persian paradise design',
    shortDescription: 'Fountains, cascading channels, rosebeds and golden chinar trees cascading down the foothills of Srinagar.',
    description:
      'Along the eastern shore of Dal Lake and beneath the Zabarwan hills, Kashmir’s Mughal Gardens embody the classic charbagh idea of a four-part paradise garden — rectilinear water channels, marble cascades, flowering terraces and views of mountains rising behind them. Together they form a harmonious ensemble of royal retreats built during the height of Mughal patronage in the seventeenth century.\n\nShalimar Bagh, Nishat Bagh and Chashme Shahi each have their own character, and Pari Mahal’s hillside terraces add breathtaking views over Srinagar. Spring brings tulips and rose bloom; summer afternoons glisten with fountain spray; in late October and November the chinar leaves turn fiery crimson and amber, creating one of Kashmir’s most photogenic seasons.',
    image: `${D}/mughal-gardens.webp`,
    gallery: [`${D}/mughal-gardens.webp`, `${D}/mughal-gardens-2.webp`, `${D}/mughal-gardens-3.webp`, `${D}/mughal-gardens-4.webp`],
    bestTime: 'March to June for roses, flowers and green terraces; late October to mid-November for golden and crimson chinar foliage.',
    duration: 'Half-day to 1 full day (4–6 hours for 3 gardens at a relaxed pace)',
    distanceInfo: 'Located along Srinagar’s foreshore belt on Dal Lake’s eastern side, approx. 5–15 km from central Srinagar.',
    altitude: 'Approx. 1,600–1,750 m (varies by garden and terrace)',
    attractions: ['Shalimar Bagh terraces and fountains', 'Nishat Bagh waterfront terraces', 'Chashme Shahi spring garden pavilion', 'Pari Mahal hillside terrace viewpoint', 'Chinar avenues and reflection pools'],
    activities: ['Guided Mughal history walks', 'Garden and floral photography', 'Evening stroll along Dal Lake foreshore after gardens', 'Combine with a Shikara ride at sunset'],
    featured: true,
    sortOrder: 12
  },
  {
    name: 'Dal Lake',
    slug: 'dal-lake',
    region: 'Central Kashmir',
    tagline: 'The liquid mirror of Srinagar — shikaras, lotus beds and houseboats',
    shortDescription: 'Drift on Kashmir’s most iconic lake among carved wooden Shikaras, floating gardens and ornate cedar houseboats.',
    description:
      'Dal Lake is the poetic heart of Srinagar — a shimmering expanse of open water, lotus beds, floating gardens (local ‘dembs’) and quiet channels framed by mountains and houseboats with intricately carved cedar balconies. More than a sightseeing backdrop, the lake is a living neighbourhood: flower sellers, vegetable growers, shopkeepers and families ply its canals every day, just as they have for generations.\n\nA late-afternoon Shikara glide lets you watch pink-gold sunset colours reflect across the water and spot landmarks like Char Chinar and Nehru Park. Staying overnight on a well-managed houseboat is one of Kashmir’s signature experiences, complete with Kashmiri walnut-wood interiors and a cup of saffron-laced Kahwa on the deck.',
    image: `${D}/dal-lake.webp`,
    gallery: [`${D}/dal-lake.webp`, `${D}/dal-lake-2.webp`, `${D}/dal-lake-3.webp`, `${D}/dal-lake-4.webp`],
    bestTime: 'April to October for shikara cruises and lotus blooms; December to February for misty romance and crisp reflections; October–November for chinar hues.',
    duration: '1–2 hours for a classic Shikara ride · 1–2 nights for a houseboat stay',
    distanceInfo: 'Central Srinagar · 5–15 minutes by car from most downtown hotels.',
    altitude: 'Approx. 1,580 m',
    attractions: ['Shikara boats and Ghat moorings', 'Lotus gardens and floating vegetable gardens', 'Houseboats with carved cedar balconies', 'Char Chinar island viewpoint', 'Nehru Park lakeside spot', 'Misty channels toward adjoining Nagin/Nigeen side'],
    activities: ['Private Shikara boat ride', 'Early-morning floating market photography tour', 'Overnight houseboat stay with Kashmiri meals', 'Golden-hour sunset cruise', 'Local craft and saffron Kahwa tasting on board'],
    featured: true,
    sortOrder: 13
  },
  {
    name: 'Wular Lake',
    slug: 'wular-lake',
    region: 'North Kashmir',
    tagline: 'A vast inland sea framed by Himalayan horizons',
    shortDescription: 'One of India’s largest freshwater lakes — shimmering horizons, bird-rich wetlands and authentic lakeside life.',
    description:
      'Stretching between Sopore and Bandipora in north Kashmir, Wular Lake is a vast freshwater basin fed chiefly by the Jhelum River. Its size and mood change dramatically with the seasons: on calm days the lake reflects the surrounding mountain ranges like polished glass, while afternoon breezes raise broad, rhythmic waves. Extensive marshes and lake margins support fish, water birds and communities who depend on lakeside livelihoods.\n\nWular also carries deep historical memory — nineteenth-century interventions and earlier hydraulic works by Suyya shaped its drainage and surrounding lands. Today, travellers come for wide open horizons, serene lakeside drives and quieter experiences away from the main tourist circuit, often combining it with a drive through Bandipora or a detour toward Gurez when the pass is open.',
    image: `${D}/wular-lake.webp`,
    gallery: [`${D}/wular-lake.webp`, `${D}/wular-lake-2.webp`, `${D}/wular-lake-3.webp`],
    bestTime: 'May to October for lakeside scenery and calm drives; October to March for seasonal migratory birdwatching along quieter shores.',
    duration: 'Half-day to full-day outing (pairs nicely with Bandipora town & river landscapes)',
    distanceInfo: 'Approx. 55–60 km north of Srinagar toward Bandipora · around 1.5–2 hours by road to lakeside points.',
    altitude: 'Approx. 1,580 m',
    attractions: ['Wular Lake open-water panoramas', 'Bandipora lakeside belt', 'Wular wetland & marsh habitats', 'Sopore–Bandipora lakeside orchards along approach roads', 'Sunset lake horizons'],
    activities: ['Lakeside drives and photography', 'Seasonal birdwatching (carry binoculars in winter)', 'Local boat experiences where officially operated and weather-safe', 'Combining with Sonamarg or Bandipora routes'],
    featured: false,
    sortOrder: 14
  },
  {
    name: 'Betaab Valley',
    slug: 'betaab-valley',
    region: 'South Kashmir',
    tagline: 'A silver stream winding between emerald meadows and towering pines',
    shortDescription: 'Named after a 1983 Bollywood classic filmed here, Betaab Valley is a jewel of green pasture, clear water and tall mountains.',
    description:
      'About 15 km from Pahalgam along the Chandanwari road, Betaab Valley (also known historically as Hajan Valley) earned its popular name from the 1983 Hindi film Betaab, which featured its postcard scenery. At roughly 2,400 metres, it unfolds as a wide carpet of meadow cradled by tall deodar slopes and rocky peaks while clear glacial water tumbles over grey boulders.\n\nWooden walkways, pine-scented picnic spots and grassy banks make Betaab especially enjoyable for families with children and couples looking for that classic ‘Kashmir postcard’ photograph. It is usually explored together with Aru Valley and Pahalgam on a full-day outing — and because of local taxi union regulations, sightseeing inside these valleys commonly uses local registered vehicles, which our planners arrange smoothly for you.',
    image: `${D}/betaab-valley.webp`,
    gallery: [`${D}/betaab-valley.webp`, `${D}/betaab-valley-2.webp`, `${D}/betaab-valley-3.webp`],
    bestTime: 'April to October (May–June for fresh blossom greens and snow on peaks, September–October for crisp light and autumn shades).',
    duration: '2–4 hours on site · best combined with Aru Valley on a 1-day excursion',
    distanceInfo: 'Approx. 15 km from Pahalgam town (~30–45 min drive); around 110 km from Srinagar via Pahalgam.',
    altitude: 'Approx. 2,400 m',
    attractions: ['Lidder stream boulder cascades in Betaab meadow', 'Wide lush valley floor and wooden footbridges', 'Deodar and pine forest backdrop', 'Himalayan mountain amphitheatre viewpoints', 'Lush meadow picnic lawns'],
    activities: ['Scenic photography', 'Easy riverside strolls', 'Horse/pony rides offered locally (negotiate official rates)', 'Family nature picnic (carry out all litter)', 'Full-day Pahalgam circuit with Aru Valley'],
    featured: true,
    sortOrder: 15
  },
  {
    name: 'Aru Valley',
    slug: 'aru-valley',
    region: 'South Kashmir',
    tagline: 'An alpine village meadow at the gateway to great Himalayan trails',
    shortDescription: 'Grazing horses, wooden cabins and high snow peaks — Aru Valley is both tranquil and the start of legendary treks.',
    description:
      'Roughly 12–14 km north-west of Pahalgam, Aru Valley sits at about 2,400 metres where forested slopes open into a wide bowl of emerald pasture crossed by clear mountain streams. Horse herds and wooden village huts give Aru an authentic pastoral charm, while snowy peaks rise steeply behind. Compared with the more structured lawns of nearby spots, Aru feels wonderfully wild and open.\n\nAru is also famous among trekkers as a primary trailhead for renowned routes toward Kolhoi Glacier and the twin lakes Tarsar and Marsar. Day-trippers can enjoy the meadows, streamside cafés and gentle pony trails, while adventure travellers can arrange properly equipped multi-day treks during the summer window. Combine Aru with Betaab Valley for one of the most scenic single days in all of Kashmir.',
    image: `${D}/aru-valley.webp`,
    gallery: [`${D}/aru-valley.webp`, `${D}/aru-valley-2.webp`, `${D}/aru-valley-3.webp`],
    bestTime: 'May to October for meadows, day hikes and treks (June–September for multi-day treks). Snow-bound and very cold in mid-winter.',
    duration: 'Half-day to 1 full day on site · multi-day trek extensions from 4–6 days',
    distanceInfo: 'Approx. 12–14 km from Pahalgam · around 35–45 minutes by local sightseeing vehicle on a mountain road.',
    altitude: 'Approx. 2,410 m',
    attractions: ['Aru alpine meadow village', 'Glacial stream meanders through the valley', 'Views toward Kolhoi Glacier trekking route', 'Trailhead of Tarsar–Marsar lake treks', 'Pine and cedar slopes framing horse pastures'],
    activities: ['Horse riding across alpine pastures', 'Day hikes to scenic viewpoints', 'Guided multi-day trekking with proper permits & gear', 'Camping on designated pitches with registered operators', 'Trout angling in permitted stretches with licence'],
    featured: false,
    sortOrder: 16
  }
];
