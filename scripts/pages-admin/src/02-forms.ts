/* ============================================================================
 * SKT Online Admin — Forms & Modal Editors (Packages, Destinations, Hotels, Vehicles, Settings)
 * ============================================================================ */

const PKG_CATEGORIES = [
  'Kashmir family packages', 'Honeymoon packages', 'Luxury Kashmir tours', 'Budget-friendly tours',
  'Adventure tours', 'Group tours', 'Customized tours', 'Weekend packages'
];

function makeNewItem(col: string): any {
  const list = (state.content && state.content[col]) || [];
  const id = nextId(list);
  const order = list.length + 1;
  if (col === 'packages') {
    return {
      id, name: '', slug: '', category: PKG_CATEGORIES[0], price: 25000, originalPrice: null,
      nights: 4, days: 5, route: '', shortDescription: '', description: '',
      image: '', images: [], hotelCategory: '3★ Comfort Hotels', hotelInfo: '', transportDetails: '',
      meals: 'Breakfast & Dinner', itinerary: [{ day: 1, title: 'Arrival in Srinagar', description: '', meals: 'Dinner', stay: 'Srinagar' }],
      activities: [], inclusions: ['Airport pickup and drop in private vehicle', 'Accommodation in hotels as per itinerary', 'Daily breakfast and dinner'],
      exclusions: ['Airfare / train tickets', 'Personal expenses, tips and pony/horse rides', 'Gulmarg Gondola tickets (as per availability)'],
      terms: 'Prices are indicative starting rates and can change with season and hotel availability.',
      badge: 'New', rating: 4.8, featured: false, enabled: true
    };
  }
  if (col === 'destinations') {
    return {
      id, name: '', slug: '', region: 'Kashmir Valley', tagline: '', shortDescription: '', description: '',
      image: '', gallery: [], bestTime: 'March to October', duration: '1–2 days', distanceInfo: '', altitude: '',
      attractions: [], activities: [], featured: false, enabled: true, sortOrder: order
    };
  }
  if (col === 'hotels') {
    return {
      id, name: '', slug: '', location: 'Srinagar', category: '3★ Deluxe', stars: 3, rating: 0, reviewsCount: 0,
      pricePerNight: 3500,
      roomCategories: [{ name: 'Deluxe Room', price: 3500, occupancy: '2 Adults' }],
      facilities: ['Wi-Fi', 'Room Service', 'Power Backup', 'Clean En-suite Bath'],
      images: [], description: '', address: '', featured: false, enabled: true
    };
  }
  if (col === 'vehicles') {
    return {
      id, name: '', category: 'Sedan', description: '', image: '',
      seats: 4, luggage: 2, pricePerDay: 2800, airportPickupPrice: 1200,
      features: ['Air-conditioned', 'Experienced local driver'], enabled: true, sortOrder: order
    };
  }
  if (col === 'testimonials') {
    return { id, name: '', location: '', rating: 5, review: '', trip: '', image: '', enabled: true, featured: false, sortOrder: order };
  }
  if (col === 'faqs') {
    return { id, question: '', answer: '', category: 'General', enabled: true, sortOrder: order };
  }
  const today = new Date().toISOString().slice(0, 10);
  return {
    id, title: '', slug: '', category: 'Itineraries & Planning', excerpt: '', coverImage: '/images/hero/dal-sunset.webp',
    readMinutes: 5, publishedDate: today, author: 'Talib Tours and Travels', intro: '',
    sections: [{ heading: '', paragraphs: [''], image: '', imageAlt: '' }], tips: [], faqs: [], tags: [], featured: false, enabled: true
  };
}

function itemDisplayTitle(item: any): string {
  return (item && (item.name || item.title || item.question)) || 'Item';
}

function fieldHtml(label: string, name: string, value: unknown, opts: { type?: string; ph?: string; help?: string; step?: string; required?: boolean } = {}): string {
  const id = 'f-' + name.replace(/[^a-zA-Z0-9_-]/g, '-') + '-' + Math.floor(Math.random() * 9999);
  const req = opts.required ? 'required' : '';
  if (opts.type === 'textarea') {
    return `<div class="field">
      <label for="${id}">${esc(label)}</label>
      <textarea id="${id}" name="${esc(name)}" rows="3" placeholder="${esc(opts.ph || '')}" ${req}>${esc(value)}</textarea>
      ${opts.help ? `<small class="help">${esc(opts.help)}</small>` : ''}
    </div>`;
  }
  const step = opts.step ? `step="${esc(opts.step)}"` : '';
  return `<div class="field">
    <label for="${id}">${esc(label)}</label>
    <input id="${id}" type="${esc(opts.type || 'text')}" name="${esc(name)}" value="${esc(value)}" placeholder="${esc(opts.ph || '')}" ${step} ${req}/>
    ${opts.help ? `<small class="help">${esc(opts.help)}</small>` : ''}
  </div>`;
}

function toggleHtml(label: string, name: string, checked: boolean, help = ''): string {
  return `<label class="toggle-row">
    <div>
      <div class="toggle-label">${esc(label)}</div>
      ${help ? `<div class="help">${esc(help)}</div>` : ''}
    </div>
    <span class="switch-wrap">
      <input type="checkbox" name="${esc(name)}" ${checked ? 'checked' : ''}/>
      <span class="switch"></span>
    </span>
  </label>`;
}

/* --------- Multi-image gallery manager (works inside editor modal) --------- */

const GALLERY_FIELD_LABEL: Record<string, { title: string; help: string }> = {
  images: { title: 'Package / Hotel Photos', help: 'Upload photos from your phone/computer or paste image links. The first photo (marked ★ Main) is the cover photo.' },
  gallery: { title: 'Destination Photos', help: 'Add beautiful photos of this place. The first photo (marked ★ Main) is the main cover photo on cards and banners.' }
};

function galleryHtml(field: string): string {
  const images: string[] = (state.editing && state.editing.imgs && state.editing.imgs[field]) || [];
  const meta = GALLERY_FIELD_LABEL[field] || { title: 'Photos', help: '' };
  return `<div class="box">
    <div class="box-head">
      <div>
        <h4>${esc(meta.title)}</h4>
        <p>${esc(meta.help)}</p>
      </div>
      <span class="count-chip">${images.length} photo${images.length === 1 ? '' : 's'}</span>
    </div>
    <div id="gallery-status" class="upload-status"></div>
    ${images.length ? `<div class="img-grid">${images.map((src, i) => `
      <div class="img-card">
        <div class="img-thumb"><img src="${esc(imgUrl(src))}" alt="" loading="lazy" onerror="this.src='data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'120\' height=\'80\'><rect width=\'100%\' height=\'100%\' fill=\'#e6ebe7\'/><text x=\'10\' y=\'45\' font-size=\'12\' fill=\'#567\'>Image</text></svg>')}'"/></div>
        ${i === 0
          ? `<div class="img-main-badge">★ Main Photo</div>`
          : `<button type="button" class="img-make-main" data-action="make-main-image" data-field="${esc(field)}" data-index="${i}">Set as Main</button>`}
        <button type="button" class="img-remove" title="Remove photo" data-action="remove-image" data-field="${esc(field)}" data-index="${i}">×</button>
      </div>`).join('')}</div>` : `<div class="empty-mini">No photos yet — upload some below or paste a link.</div>`}
    <div class="btn-row" style="margin-top:12px">
      <button type="button" class="btn btn-emerald" data-action="pick-multi-upload" data-field="${esc(field)}">${iconSvg('upload')} Upload Photos</button>
      <span class="muted-sm">JPG, PNG or WebP — auto-compressed &amp; stored in Supabase</span>
    </div>
    <div class="url-add-row">
      <input type="url" id="gallery-url-${esc(field)}" placeholder="Or paste photo link here — https://..."/>
      <button type="button" class="btn btn-outline" data-action="add-image-url" data-field="${esc(field)}">Add Link</button>
    </div>
  </div>`;
}

/* --------------------- Single image picker for forms --------------------- */

function singleImageHtml(label: string, inputName: string, currentUrl: string, idSuffix: string, help = '', ph = 'https://... or /images/...'): string {
  const inpId = 'single-inp-' + idSuffix;
  const pvId = 'single-pv-' + idSuffix;
  return `<div class="field">
    <label for="${inpId}">${esc(label)}</label>
    <div class="single-img-wrap">
      <div class="single-pv">${currentUrl ? `<img id="${pvId}" src="${esc(imgUrl(currentUrl))}" alt="" onerror="this.style.display='none'"/>` : `<img id="${pvId}" src="${esc(imgUrl(currentUrl))}" alt="" style="display:none"/>`}</div>
      <div style="flex:1;min-width:200px">
        <input type="text" id="${inpId}" name="${esc(inputName)}" value="${esc(currentUrl || '')}" placeholder="${esc(ph)}" data-pv-id="${pvId}"/>
        <div class="btn-row" style="margin-top:8px">
          <button type="button" class="btn btn-outline btn-sm" data-action="upload-single-for" data-inp-id="${inpId}" data-pv-id="${pvId}">${iconSvg('upload')} Upload Photo</button>
        </div>
        ${help ? `<small class="help">${esc(help)}</small>` : ''}
      </div>
    </div>
  </div>`;
}

/* ------------------------------ Package editor ------------------------------ */

function openEditor(col: string, index: number) {
  const arr = (state.content && state.content[col]) || [];
  const isNew = index < 0;
  const raw = isNew ? makeNewItem(col) : arr[index];
  if (!raw) return;
  const item = JSON.parse(JSON.stringify(raw));
  const imgs: Record<string, string[]> = {};
  if (col === 'packages') {
    item.images = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
    item.itinerary = Array.isArray(item.itinerary) && item.itinerary.length ? item.itinerary : [{ day: 1, title: '', description: '', meals: '', stay: '' }];
    imgs.images = item.images.slice();
  } else if (col === 'destinations') {
    item.gallery = Array.isArray(item.gallery) ? item.gallery : [];
    imgs.gallery = item.gallery.length ? item.gallery.slice() : (item.image ? [item.image] : []);
  } else if (col === 'hotels') {
    item.images = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
    item.roomCategories = Array.isArray(item.roomCategories) ? item.roomCategories : [];
    imgs.images = item.images.slice();
  } else if (col === 'blogPosts') {
    item.sections = Array.isArray(item.sections) ? item.sections.map((s: any) => ({
      heading: String(s?.heading || ''),
      paragraphs: Array.isArray(s?.paragraphs) ? s.paragraphs : [],
      image: String(s?.image || ''),
      imageAlt: String(s?.imageAlt || '')
    })) : [];
    item.tips = Array.isArray(item.tips) ? item.tips : [];
    item.faqs = Array.isArray(item.faqs) ? item.faqs : [];
    item.tags = Array.isArray(item.tags) ? item.tags : [];
  }
  state.editing = { col, index, item, isNew, imgs };
  const titles: Record<string, string> = { packages: 'Package', destinations: 'Destination', hotels: 'Hotel', vehicles: 'Vehicle', testimonials: 'Testimonial', faqs: 'FAQ', blogPosts: 'Blog Article' };
  const body = editorBodyHtml(col, item, imgs);
  openModal(
    `${isNew ? 'Add New' : 'Edit'} ${titles[col] || 'Item'}`,
    `<form id="item-editor-form" data-form="item-editor" novalidate>${body}</form>`,
    `<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
     <button type="submit" form="item-editor-form" class="btn btn-gold btn-lg">${isNew ? 'Add & Publish Live' : 'Save Changes'}</button>`,
    true
  );
}

function editorBodyHtml(col: string, item: any, imgs: Record<string, string[]>): string {
  if (col === 'packages') {
    return `
      ${toggleHtml('Show this package on the website', 'enabled', item.enabled !== false, 'Turn off to hide it from the website without deleting it.')}
      ${toggleHtml('Featured on Home page', 'featured', !!item.featured, 'Featured packages appear in the main homepage section.')}
      <div class="box">
        <h4>Basic Details</h4>
        <div class="grid-2">
          ${fieldHtml('Package Name', 'name', item.name, { required: true, ph: 'e.g. Kashmir Honeymoon Special 6N/7D' })}
          ${fieldHtml('URL Slug (link name)', 'slug', item.slug, { ph: 'Auto-made from name if left blank', help: 'Lowercase letters and hyphens, e.g. kashmir-honeymoon-6n-7d' })}
        </div>
        <div class="grid-2">
          <div class="field">
            <label for="pkg-cat-inp">Category</label>
            <input id="pkg-cat-inp" list="pkg-cat-list" name="category" value="${esc(item.category)}"/>
            <datalist id="pkg-cat-list">${PKG_CATEGORIES.map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>
          </div>
          ${fieldHtml('Badge / Tag (small label on card)', 'badge', item.badge, { ph: 'e.g. Bestseller, Honeymoon Favourite (optional)' })}
        </div>
        ${fieldHtml('Tour Route', 'route', item.route, { ph: 'e.g. Srinagar → Gulmarg → Pahalgam → Srinagar' })}
        ${fieldHtml('Short Description (shown on cards)', 'shortDescription', item.shortDescription, { type: 'textarea', ph: '2–3 sentences that make travellers want to book.' })}
        ${fieldHtml('Full Description (shown on package page)', 'description', item.description, { type: 'textarea', ph: 'Detailed description of the experience…' })}
      </div>
      <div class="box">
        <h4>Pricing &amp; Duration</h4>
        <div class="grid-4">
          ${fieldHtml('Price (₹ per person)', 'price', item.price, { type: 'number', ph: '28500' })}
          ${fieldHtml('Old Price (₹ strike-through)', 'originalPrice', item.originalPrice === null || item.originalPrice === undefined ? '' : item.originalPrice, { type: 'number', ph: 'Leave blank if no discount' })}
          ${fieldHtml('Nights', 'nights', item.nights, { type: 'number' })}
          ${fieldHtml('Days', 'days', item.days, { type: 'number' })}
        </div>
        ${fieldHtml('Hotel Category Label', 'hotelCategory', item.hotelCategory, { ph: 'e.g. 3★ Deluxe / Houseboat' })}
        <small class="help">Leaving Old Price blank removes the discount strike-through.</small>
      </div>
      <div id="gallery-box-images">${galleryHtml('images')}</div>
      <div class="box">
        <div class="box-head">
          <div><h4>Day-by-Day Itinerary</h4><p>Shown day-by-day on the package page.</p></div>
          <button type="button" class="btn btn-outline btn-sm" data-action="add-itinerary-day">+ Add Day</button>
        </div>
        <div id="itinerary-list-box">${itineraryRowsHtml(item.itinerary)}</div>
      </div>
      <div class="box">
        <h4>Inclusions, Exclusions &amp; Highlights</h4>
        <div class="grid-2">
          ${fieldHtml('What is Included (one per line)', 'inclusions', linesText(item.inclusions), { type: 'textarea', ph: 'Airport transfers\nBreakfast & dinner\nPrivate cab for sightseeing' })}
          ${fieldHtml('What is Not Included (one per line)', 'exclusions', linesText(item.exclusions), { type: 'textarea', ph: 'Airfare\nLunch and personal expenses' })}
        </div>
        ${fieldHtml('Activities / Highlights (one per line)', 'activities', linesText(item.activities), { type: 'textarea', ph: 'Shikara ride on Dal Lake\nGondola visit (own ticket)\nBetaab Valley visit' })}
        <div class="grid-2">
          ${fieldHtml('Meals Summary', 'meals', item.meals, { ph: 'e.g. Breakfast & Dinner (MAP)' })}
          ${fieldHtml('Transport Details', 'transportDetails', item.transportDetails, { ph: 'e.g. Private Sedan / SUV for entire tour' })}
        </div>
        ${fieldHtml('Hotel / Stay Details', 'hotelInfo', item.hotelInfo, { type: 'textarea', ph: 'e.g. 2 nights Deluxe Houseboat in Srinagar + 3 nights Hotel in Gulmarg/Pahalgam' })}
        ${fieldHtml('Important Terms / Cancellation Notes', 'terms', item.terms, { type: 'textarea' })}
        <div class="grid-2">
          ${fieldHtml('Display Rating (1–5)', 'rating', item.rating, { type: 'number', step: '0.1' })}
        </div>
      </div>
    `;
  }

  if (col === 'destinations') {
    return `
      ${toggleHtml('Show this destination on the website', 'enabled', item.enabled !== false, 'Hidden destinations are removed from destination pages and lists.')}
      ${toggleHtml('Featured Destination (Homepage)', 'featured', !!item.featured, 'Featured destinations show in the Popular Destinations section on Home.')}
      <div class="box">
        <h4>Destination Details</h4>
        <div class="grid-2">
          ${fieldHtml('Destination Name', 'name', item.name, { required: true, ph: 'e.g. Doodhpathri' })}
          ${fieldHtml('URL Slug', 'slug', item.slug, { ph: 'Auto-made from name if left blank' })}
        </div>
        <div class="grid-2">
          ${fieldHtml('Region', 'region', item.region, { ph: 'e.g. Budgam · Central Kashmir' })}
          ${fieldHtml('Tagline', 'tagline', item.tagline, { ph: 'e.g. Valley of Milk & Meadows' })}
        </div>
        ${fieldHtml('Short Description (for cards)', 'shortDescription', item.shortDescription, { type: 'textarea' })}
        ${fieldHtml('Full Description (travel guide)', 'description', item.description, { type: 'textarea', ph: 'Write about the scenery, nature, and what travellers can enjoy here…' })}
      </div>
      <div id="gallery-box-gallery">${galleryHtml('gallery')}</div>
      <div class="box">
        <h4>Travel Facts &amp; Highlights</h4>
        <div class="grid-2">
          ${fieldHtml('Best Time to Visit', 'bestTime', item.bestTime, { ph: 'e.g. April to October' })}
          ${fieldHtml('Suggested Duration', 'duration', item.duration, { ph: 'e.g. Full-day excursion (1 day)' })}
          ${fieldHtml('Distance / Access', 'distanceInfo', item.distanceInfo, { ph: 'e.g. ~42 km (1.5 hours drive) from Srinagar' })}
          ${fieldHtml('Altitude', 'altitude', item.altitude, { ph: 'e.g. 2,730 metres (8,957 ft)' })}
        </div>
        <div class="grid-2">
          ${fieldHtml('Top Attractions (one per line)', 'attractions', linesText(item.attractions), { type: 'textarea' })}
          ${fieldHtml('Activities (one per line)', 'activities', linesText(item.activities), { type: 'textarea' })}
        </div>
        ${fieldHtml('Sort Order (smaller shows first)', 'sortOrder', item.sortOrder, { type: 'number' })}
      </div>
    `;
  }

  if (col === 'hotels') {
    return `
      <div class="notice-bar">Honest showcase rule: hotel names stay clearly marked <strong>(Sample Listing)</strong> on the public website so travellers know these are example room categories.</div>
      ${toggleHtml('Show this hotel on the website', 'enabled', item.enabled !== false)}
      ${toggleHtml('Featured Hotel', 'featured', !!item.featured)}
      <div class="box">
        <h4>Hotel Basics</h4>
        ${fieldHtml('Hotel / Property Name (without Sample Listing tag — tag is added automatically)', 'nameClean', String(item.name || '').replace(/\s*\(Sample Listing\)\s*/gi, '').trim(), { required: true, ph: 'e.g. Valley Pine Retreat' })}
        <div class="grid-2">
          ${fieldHtml('Location / Town', 'location', item.location, { ph: 'e.g. Srinagar, Dal Lake Boulevard' })}
          ${fieldHtml('Category Label', 'category', item.category, { ph: 'e.g. 3★ Deluxe, 4★ Premium, Houseboat, 5★ Luxury' })}
        </div>
        <div class="grid-3">
          ${fieldHtml('Stars (1–5)', 'stars', item.stars, { type: 'number' })}
          ${fieldHtml('Price Per Night (₹)', 'pricePerNight', item.pricePerNight, { type: 'number' })}
          ${fieldHtml('Rating (1.0–5.0, 0 if not rated)', 'rating', item.rating, { type: 'number', step: '0.1' })}
        </div>
        ${fieldHtml('Short Description', 'description', item.description, { type: 'textarea' })}
        ${fieldHtml('Address / Area Note', 'address', item.address, { ph: 'e.g. Near Boulevard Road, Srinagar (indicative location)' })}
      </div>
      <div id="gallery-box-images">${galleryHtml('images')}</div>
      <div class="box">
        <div class="box-head">
          <div><h4>Room Types &amp; Indicative Tariffs</h4><p>Each room type shows its price per night on the card.</p></div>
          <button type="button" class="btn btn-outline btn-sm" data-action="add-room-type">+ Add Room Type</button>
        </div>
        <div id="roomcat-list-box">${roomCatRowsHtml(item.roomCategories)}</div>
      </div>
      <div class="box">
        ${fieldHtml('Hotel Facilities (one per line)', 'facilities', linesText(item.facilities), { type: 'textarea', ph: 'Free Wi-Fi\nBreakfast included\nRoom service\nParking' })}
      </div>
    `;
  }

  if (col === 'testimonials') {
    return `
      ${toggleHtml('Show this testimonial on the website', 'enabled', item.enabled !== false, 'Turn off to hide it from the homepage without deleting it.')}
      ${toggleHtml('Highlight this testimonial', 'featured', !!item.featured)}
      <div class="box">
        <h4>Guest Review Details</h4>
        <div class="grid-2">
          ${fieldHtml('Guest Name', 'name', item.name, { required: true, ph: 'e.g. Rahul & Ananya Sharma' })}
          ${fieldHtml('City / Location', 'location', item.location, { ph: 'e.g. Mumbai' })}
        </div>
        <div class="grid-2">
          ${fieldHtml('Trip Taken (optional)', 'trip', item.trip, { ph: 'e.g. Honeymoon Package' })}
          ${fieldHtml('Rating (1 to 5 stars)', 'rating', item.rating || 5, { type: 'number', step: '1', help: 'Number from 1 to 5.' })}
        </div>
        ${fieldHtml('Review / Experience Text', 'review', item.review, { type: 'textarea', required: true, ph: 'Write what the guest shared about their Kashmir trip…' })}
        ${fieldHtml('Display Order (smaller number shows first)', 'sortOrder', item.sortOrder, { type: 'number' })}
      </div>
      ${singleImageHtml('Guest Photo (optional — leave blank for initial letter)', 'image', item.image || '', 'test-img', 'A small circular photo shows beside their name.')}
    `;
  }

  if (col === 'faqs') {
    return `
      ${toggleHtml('Show this question on the website', 'enabled', item.enabled !== false, 'Hidden questions disappear from the homepage FAQ list.')}
      <div class="box">
        <h4>Question &amp; Answer</h4>
        ${fieldHtml('Question', 'question', item.question, { type: 'textarea', required: true, ph: 'e.g. What is the best time to visit Kashmir?' })}
        ${fieldHtml('Answer', 'answer', item.answer, { type: 'textarea', required: true, ph: 'Write a clear, honest answer…' })}
        <div class="grid-2">
          ${fieldHtml('Category / Group Label', 'category', item.category || 'General', { ph: 'General, Packages, Weather, Gondola…' })}
          ${fieldHtml('Display Order (smaller shows first)', 'sortOrder', item.sortOrder, { type: 'number' })}
        </div>
        <small class="help">The homepage shows up to 8 visible questions in this order.</small>
      </div>
    `;
  }

  if (col === 'blogPosts') {
    const cats = Array.from(new Set((state.content.blogPosts || []).map((x: any) => String(x.category || '')).concat(['Itineraries & Planning', 'Season & Weather', 'Food & Culture', 'Travel Stories', 'Offbeat Kashmir']).filter(Boolean)));
    return `
      ${toggleHtml('Publish this article on the website', 'enabled', item.enabled !== false, 'Turn off to hide from the blog page and article links without deleting your writing.')}
      ${toggleHtml('Featured article', 'featured', !!item.featured)}
      <div class="box">
        <h4>Article Title &amp; Summary</h4>
        ${fieldHtml('Article Title', 'title', item.title, { required: true, ph: 'e.g. Best Time to Visit Gulmarg for Snow' })}
        <div class="grid-2">
          ${fieldHtml('URL Slug (link name)', 'slug', item.slug, { ph: 'Auto-made from title if left blank', help: 'Lowercase letters, numbers and hyphens.' })}
          <div class="field">
            <label>Category</label>
            <input list="blog-cat-list" name="category" value="${esc(item.category)}"/>
            <datalist id="blog-cat-list">${cats.map((c) => `<option value="${esc(c)}"></option>`).join('')}</datalist>
          </div>
        </div>
        ${fieldHtml('Short Summary (shown on blog cards & Google)', 'excerpt', item.excerpt, { type: 'textarea', ph: '2–3 short sentences summarising what the reader will learn…' })}
        ${fieldHtml('Opening Introduction (shown larger at top of article)', 'intro', item.intro, { type: 'textarea', ph: 'A warm opening paragraph introducing the topic…' })}
        <div class="grid-3">
          ${fieldHtml('Publish Date', 'publishedDate', item.publishedDate, { type: 'date' })}
          ${fieldHtml('Reading Time (minutes)', 'readMinutes', item.readMinutes || 5, { type: 'number' })}
          ${fieldHtml('Author Name', 'author', item.author, { ph: 'Talib Tours and Travels' })}
        </div>
      </div>
      ${singleImageHtml('Cover Photo', 'coverImage', item.coverImage || '', 'blog-cover', 'Shown at the top of the article and on blog cards. Landscape photos work best.', '/images/hero/dal-sunset.webp or https://...')}
      <div class="box">
        <div class="box-head">
          <div><h4>Article Sections (Heading + Paragraphs)</h4><p>Add as many sections as you like. Separate paragraphs with an empty line.</p></div>
          <button type="button" class="btn btn-outline btn-sm" data-action="add-blog-section">+ Add Section</button>
        </div>
        <div id="blog-sections-box">${blogSectionsRowsHtml(item.sections)}</div>
      </div>
      <div class="box">
        ${fieldHtml('Insider Tips (one tip per line, optional)', 'tips', linesText(item.tips), { type: 'textarea', ph: 'Carry warm layers even in summer for high passes\nBook Gondola tickets online in advance' })}
        ${fieldHtml('Search Tags (comma separated, e.g. gulmarg, snow, winter)', 'tags', (item.tags || []).join(', '))}
      </div>
      <div class="box">
        <div class="box-head">
          <div><h4>Quick Questions in This Article (optional)</h4><p>Small question-and-answer boxes at the bottom of this specific article.</p></div>
          <button type="button" class="btn btn-outline btn-sm" data-action="add-blog-faq">+ Add FAQ</button>
        </div>
        <div id="blog-faqs-box">${blogFaqsRowsHtml(item.faqs)}</div>
      </div>
    `;
  }

  // Vehicles
  return `
    ${toggleHtml('Show this vehicle on the website', 'enabled', item.enabled !== false)}
    <div class="box">
      <h4>Vehicle Details</h4>
      ${fieldHtml('Vehicle Name', 'name', item.name, { required: true, ph: 'e.g. Toyota Innova Crysta' })}
      <div class="grid-2">
        <div class="field">
          <label>Vehicle Type / Category</label>
          <input list="veh-cat-list" name="category" value="${esc(item.category)}"/>
          <datalist id="veh-cat-list"><option value="Sedan"></option><option value="SUV"></option><option value="Innova Crysta"></option><option value="Tempo Traveller"></option><option value="Luxury Coach"></option></datalist>
        </div>
        ${fieldHtml('Sort Order', 'sortOrder', item.sortOrder, { type: 'number' })}
      </div>
      <div class="grid-4">
        ${fieldHtml('Seats (passengers)', 'seats', item.seats, { type: 'number' })}
        ${fieldHtml('Luggage Bags', 'luggage', item.luggage, { type: 'number' })}
        ${fieldHtml('Price Per Day (₹)', 'pricePerDay', item.pricePerDay, { type: 'number' })}
        ${fieldHtml('Airport Pickup/Drop (₹)', 'airportPickupPrice', item.airportPickupPrice, { type: 'number' })}
      </div>
      ${fieldHtml('Description', 'description', item.description, { type: 'textarea' })}
      ${fieldHtml('Features (one per line)', 'features', linesText(item.features), { type: 'textarea', ph: 'Pushback seats\nAmple luggage space\nExperienced hill driver' })}
    </div>
    ${singleImageHtml('Vehicle Photo', 'image', item.image || '', 'veh-img', 'Upload a clear side/front photo of the vehicle.')}
  `;
}

function itineraryRowsHtml(rows: any[]): string {
  const list = rows && rows.length ? rows : [{ day: 1, title: '', description: '', meals: '', stay: '' }];
  return list.map((r: any, i: number) => `
    <div class="it-day-card" data-it-row="1">
      <div class="it-day-head">
        <span class="it-day-num">Day ${i + 1}</span>
        <div class="btn-row">
          ${i > 0 ? `<button type="button" class="btn-mini" data-action="move-itinerary" data-index="${i}" data-dir="-1">↑ Move Up</button>` : ''}
          <button type="button" class="btn-mini danger" data-action="remove-itinerary" data-index="${i}">Remove</button>
        </div>
      </div>
      <input type="hidden" name="it_day_num" value="${i + 1}"/>
      <div class="grid-2">
        <input type="text" name="it_title" value="${esc(r.title)}" placeholder="Day title — e.g. Arrival in Srinagar & Shikara Ride"/>
        <div class="grid-2" style="gap:8px">
          <input type="text" name="it_stay" value="${esc(r.stay)}" placeholder="Overnight stay (e.g. Srinagar)"/>
          <input type="text" name="it_meals" value="${esc(r.meals)}" placeholder="Meals (e.g. Dinner)"/>
        </div>
      </div>
      <textarea name="it_desc" rows="2" placeholder="What will guests do and see on this day?">${esc(r.description)}</textarea>
    </div>
  `).join('');
}

function roomCatRowsHtml(rows: any[]): string {
  const list = rows && rows.length ? rows : [{ name: 'Standard Room', price: 0, occupancy: '2 Adults' }];
  return list.map((r: any, i: number) => `
    <div class="room-row" data-room-row="1">
      <input type="text" name="room_name" value="${esc(r.name)}" placeholder="Room name (e.g. Deluxe Room)"/>
      <input type="number" name="room_price" value="${esc(r.price)}" placeholder="Price per night (₹)" min="0"/>
      <input type="text" name="room_occ" value="${esc(r.occupancy)}" placeholder="e.g. 2 Adults"/>
      <button type="button" class="btn-mini danger" data-action="remove-room" data-index="${i}">×</button>
    </div>
  `).join('');
}

function readItineraryFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-it-row]')) as HTMLElement[];
  return rows.map((row, i) => ({
    day: i + 1,
    title: String((row.querySelector('[name="it_title"]') as HTMLInputElement)?.value || '').trim(),
    stay: String((row.querySelector('[name="it_stay"]') as HTMLInputElement)?.value || '').trim(),
    meals: String((row.querySelector('[name="it_meals"]') as HTMLInputElement)?.value || '').trim(),
    description: String((row.querySelector('[name="it_desc"]') as HTMLTextAreaElement)?.value || '').trim()
  })).filter((r) => r.title || r.description);
}

function blogSectionsRowsHtml(rows: any[]): string {
  const list = Array.isArray(rows) ? rows : [];
  if (!list.length) return '<p class="muted-sm" style="padding:6px 0 12px">No sections added yet — click "+ Add Section" above to write the body of your article.</p>';
  return list.map((r: any, i: number) => {
    const paras = r.paragraphsText !== undefined ? String(r.paragraphsText) : (Array.isArray(r.paragraphs) ? r.paragraphs.join('\n\n') : String(r.paragraphs || ''));
    return `<div class="it-day-card" data-blog-sec="1">
      <div class="it-day-head">
        <span class="it-day-num">Section ${i + 1}</span>
        <div class="btn-row">
          ${i > 0 ? `<button type="button" class="btn-mini" data-action="move-blog-section" data-index="${i}" data-dir="-1">↑ Move Up</button>` : ''}
          <button type="button" class="btn-mini danger" data-action="remove-blog-section" data-index="${i}">Remove</button>
        </div>
      </div>
      <div class="field"><label>Section Heading</label><input type="text" name="sec_heading" value="${esc(r.heading)}" placeholder="e.g. Day 1: Arriving in Srinagar &amp; First Glimpse of Dal Lake"/></div>
      <div class="field"><label>Paragraphs (leave an empty line between paragraphs)</label><textarea name="sec_paragraphs" rows="5" placeholder="Write the first paragraph here…&#10;&#10;Write the next paragraph here…">${esc(paras)}</textarea></div>
      <div class="blog-sec-photo">${singleImageHtml('Section Photo (optional)', `sec_img_${i}`, r.image || '', `blogsec-${i}`, '', '/images/... or https://...')}</div>
    </div>`;
  }).join('');
}

function blogFaqsRowsHtml(rows: any[]): string {
  const list = Array.isArray(rows) ? rows : [];
  if (!list.length) return '<p class="muted-sm" style="padding:4px 0">Optional — no extra Q&amp;A added yet.</p>';
  return list.map((f: any, i: number) => `
    <div class="it-day-card" data-blog-faq="1">
      <div class="it-day-head">
        <span class="it-day-num">Question ${i + 1}</span>
        <button type="button" class="btn-mini danger" data-action="remove-blog-faq" data-index="${i}">Remove</button>
      </div>
      <input type="text" name="bf_q" value="${esc(f.q)}" placeholder="Question"/>
      <textarea name="bf_a" rows="2" placeholder="Short answer">${esc(f.a)}</textarea>
    </div>`).join('');
}

function readBlogSectionsRawFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-blog-sec]')) as HTMLElement[];
  return rows.map((row) => ({
    heading: String((row.querySelector('[name="sec_heading"]') as HTMLInputElement)?.value || ''),
    paragraphsText: String((row.querySelector('[name="sec_paragraphs"]') as HTMLTextAreaElement)?.value || ''),
    image: String((row.querySelector('input[name^="sec_img_"]') as HTMLInputElement)?.value || '')
  }));
}

function readBlogFaqsRawFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-blog-faq]')) as HTMLElement[];
  return rows.map((row) => ({
    q: String((row.querySelector('[name="bf_q"]') as HTMLInputElement)?.value || ''),
    a: String((row.querySelector('[name="bf_a"]') as HTMLTextAreaElement)?.value || '')
  }));
}

function paragraphsFromText(text: string): string[] {
  return String(text || '').split(/\r?\n\s*\r?\n/).map((s) => s.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean);
}

function readRoomsFromDom(): any[] {
  const rows = Array.prototype.slice.call(document.querySelectorAll('[data-room-row]')) as HTMLElement[];
  return rows.map((row) => ({
    name: String((row.querySelector('[name="room_name"]') as HTMLInputElement)?.value || '').trim(),
    price: Number((row.querySelector('[name="room_price"]') as HTMLInputElement)?.value || 0),
    occupancy: String((row.querySelector('[name="room_occ"]') as HTMLInputElement)?.value || '').trim() || '2 Adults'
  })).filter((r) => r.name);
}

function refreshEditorGalleryDom(field: string) {
  if (!state.editing) return;
  const box = document.getElementById('gallery-box-' + field);
  if (box) box.innerHTML = galleryHtml(field);
}

async function readEditorForm(form: HTMLFormElement): Promise<void> {
  if (!state.editing) return;
  const { col, index, item, isNew } = state.editing;
  const fd = new FormData(form);
  const str = (k: string) => String(fd.get(k) || '').trim();
  const num = (k: string, fallback = 0) => {
    const v = fd.get(k);
    if (v === null || String(v).trim() === '') return fallback;
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const checked = (k: string) => fd.get(k) === 'on';

  if (!str('name') && col !== 'hotels' && col !== 'faqs' && col !== 'blogPosts') {
    pushToast('Please enter a name before saving.', 'err');
    return;
  }

  let updated: any = { ...item };
  if (col === 'packages') {
    const imgs = (state.editing.imgs && state.editing.imgs.images) || [];
    const nights = Math.max(1, num('nights', item.nights || 1));
    let days = Math.max(1, num('days', item.days || nights + 1));
    if (!days) days = nights + 1;
    const slug = slugify(str('slug') || str('name')) || ('package-' + nextId(state.content.packages));
    updated = {
      ...updated,
      name: str('name'),
      slug,
      category: str('category') || PKG_CATEGORIES[0],
      badge: str('badge'),
      route: str('route'),
      shortDescription: str('shortDescription'),
      description: str('description'),
      price: num('price', 0),
      originalPrice: String(fd.get('originalPrice') || '').trim() === '' ? null : num('originalPrice', 0),
      nights,
      days,
      hotelCategory: str('hotelCategory'),
      images: imgs.slice(),
      image: imgs[0] || item.image || '/images/hero/dal-sunset.webp',
      itinerary: readItineraryFromDom(),
      inclusions: splitLines(str('inclusions')),
      exclusions: splitLines(str('exclusions')),
      activities: splitLines(str('activities')),
      meals: str('meals'),
      transportDetails: str('transportDetails'),
      hotelInfo: str('hotelInfo'),
      terms: str('terms'),
      rating: Math.max(0, Math.min(5, num('rating', 4.8))),
      featured: checked('featured'),
      enabled: checked('enabled')
    };
  } else if (col === 'destinations') {
    const gallery = (state.editing.imgs && state.editing.imgs.gallery) || [];
    const slug = slugify(str('slug') || str('name')) || ('destination-' + nextId(state.content.destinations));
    updated = {
      ...updated,
      name: str('name'),
      slug,
      region: str('region'),
      tagline: str('tagline'),
      shortDescription: str('shortDescription'),
      description: str('description'),
      gallery: gallery.slice(),
      image: gallery[0] || item.image || '/images/hero/dal-sunset.webp',
      bestTime: str('bestTime'),
      duration: str('duration'),
      distanceInfo: str('distanceInfo'),
      altitude: str('altitude'),
      attractions: splitLines(str('attractions')),
      activities: splitLines(str('activities')),
      featured: checked('featured'),
      enabled: checked('enabled'),
      sortOrder: num('sortOrder', index + 1)
    };
  } else if (col === 'hotels') {
    const cleanName = String(fd.get('nameClean') || '').trim();
    if (!cleanName) { pushToast('Please enter a hotel name.', 'err'); return; }
    const imgs = (state.editing.imgs && state.editing.imgs.images) || [];
    updated = {
      ...updated,
      name: cleanName.replace(/\s*\(Sample Listing\)\s*/gi, '') + ' (Sample Listing)',
      slug: slugify(cleanName) || ('hotel-' + nextId(state.content.hotels)),
      location: str('location'),
      category: str('category'),
      stars: Math.max(1, Math.min(5, Math.round(num('stars', 3)))),
      pricePerNight: num('pricePerNight', 0),
      rating: Math.max(0, Math.min(5, num('rating', 0))),
      reviewsCount: Number(updated.reviewsCount || 0),
      description: str('description'),
      address: str('address'),
      images: imgs.slice(),
      roomCategories: readRoomsFromDom(),
      facilities: splitLines(str('facilities')),
      featured: checked('featured'),
      enabled: checked('enabled')
    };
  } else if (col === 'vehicles') {
    updated = {
      ...updated,
      name: str('name'),
      category: str('category') || 'Sedan',
      description: str('description'),
      seats: Math.max(1, Math.round(num('seats', 4))),
      luggage: Math.max(0, Math.round(num('luggage', 2))),
      pricePerDay: num('pricePerDay', 0),
      airportPickupPrice: num('airportPickupPrice', 0),
      features: splitLines(str('features')),
      image: str('image') || item.image || '/images/vehicles/sedan.webp',
      enabled: checked('enabled'),
      sortOrder: num('sortOrder', index + 1)
    };
  } else if (col === 'testimonials') {
    if (!str('review')) { pushToast('Please enter the guest review text.', 'err'); return; }
    updated = {
      ...updated,
      name: str('name'),
      location: str('location'),
      trip: str('trip'),
      review: str('review'),
      image: str('image'),
      rating: Math.max(1, Math.min(5, Math.round(num('rating', 5)))),
      featured: checked('featured'),
      enabled: checked('enabled'),
      sortOrder: num('sortOrder', index + 1)
    };
  } else if (col === 'faqs') {
    if (!str('question') || !str('answer')) { pushToast('Please enter both a question and an answer.', 'err'); return; }
    updated = {
      id: item.id,
      question: str('question'),
      answer: str('answer'),
      category: str('category') || 'General',
      enabled: checked('enabled'),
      sortOrder: num('sortOrder', index + 1)
    };
  } else if (col === 'blogPosts') {
    const title = str('title');
    if (!title) { pushToast('Please enter an article title.', 'err'); return; }
    const slug = slugify(str('slug') || title) || ('story-' + nextId(state.content.blogPosts));
    const sections = readBlogSectionsRawFromDom()
      .map((r) => ({ heading: r.heading.trim(), paragraphs: paragraphsFromText(r.paragraphsText), image: r.image.trim(), imageAlt: r.heading.trim() }))
      .filter((s) => s.heading || s.paragraphs.length);
    updated = {
      ...updated,
      title,
      slug,
      category: str('category') || 'Travel Stories',
      excerpt: str('excerpt'),
      coverImage: str('coverImage') || item.coverImage || '/images/hero/dal-sunset.webp',
      readMinutes: Math.max(1, Math.min(120, Math.round(num('readMinutes', 5)))),
      publishedDate: str('publishedDate') || new Date().toISOString().slice(0, 10),
      author: str('author') || 'Talib Tours and Travels',
      intro: str('intro'),
      sections,
      tips: splitLines(str('tips')),
      faqs: readBlogFaqsRawFromDom().map((f) => ({ q: f.q.trim(), a: f.a.trim() })).filter((f) => f.q || f.a),
      tags: str('tags').split(',').map((t) => t.trim()).filter(Boolean),
      featured: checked('featured'),
      enabled: checked('enabled')
    };
  }

  const arr = state.content[col] || (state.content[col] = []);
  if (typeof updated.slug === 'string' && updated.slug) {
    const baseSlug = updated.slug;
    let candidateSlug = baseSlug;
    let n = 2;
    while (arr.some((x: any, i: number) => i !== index && x && x.slug === candidateSlug)) {
      candidateSlug = `${baseSlug}-${n++}`;
    }
    updated.slug = candidateSlug;
  }
  if (isNew) {
    updated.id = nextId(arr);
    arr.unshift(updated);
  } else {
    updated.id = Number(updated.id ?? item.id) || nextId(arr);
    arr[index] = updated;
  }

  const titleLabel = itemDisplayTitle(updated);
  const ok = await persistContent(isNew ? `${titleLabel} added! Live website updates in ~15 seconds.` : `${titleLabel} updated! Live website updates in ~15 seconds.`);
  if (ok) {
    state.editing = null;
    closeModal();
    renderMainOnly();
  } else {
    // Revert local array change so UI matches Supabase truth until save succeeds
    if (isNew) arr.shift();
  }
}

/* =========================== Site Settings Forms =========================== */

const SETTINGS_SUBS = [
  { id: 'brand', label: 'Business Name & Logo' },
  { id: 'contact', label: 'Contact & WhatsApp' },
  { id: 'hero', label: 'Homepage & Banner' },
  { id: 'offers', label: 'Offers & Stats' },
  { id: 'pages', label: 'About & Page Text' },
  { id: 'footer', label: 'Footer & Social Links' }
];

let currentHeroSlidesDraft: any[] | null = null;

function heroSlidesRowsHtml(rows: any[]): string {
  return rows.map((r: any, i: number) => {
    const sid = `hero-${i}`;
    return `<div class="hero-edit-card" data-hero-row="1">
      <div class="it-day-head">
        <span class="it-day-num">Slide ${i + 1}</span>
        <button type="button" class="btn-mini danger" data-action="remove-hero-slide" data-index="${i}">Remove Slide</button>
      </div>
      ${singleImageHtml('Slide Background Photo', `hero_image_${i}`, r.image || '', sid, 'Tip: Wide landscape photos look best (1600px+ wide). Upload your own Kashmir photos!')}
      <div class="grid-2">
        ${fieldHtml('Location Label', `hero_location_${i}`, r.location || '', { ph: 'e.g. Gulmarg, Kashmir' })}
        ${fieldHtml('Short Caption', `hero_caption_${i}`, r.caption || '', { ph: 'One poetic line about the view' })}
      </div>
    </div>`;
  }).join('');
}

function readHeroSlidesFromDom(scope?: ParentNode): any[] {
  const root: ParentNode = scope || document;
  const rows = Array.prototype.slice.call(root.querySelectorAll('[data-hero-row]')) as HTMLElement[];
  const prevSlides = state.content && Array.isArray(state.content.settings.heroSlides) ? state.content.settings.heroSlides : [];
  return rows.map((row: HTMLElement, i: number) => {
    const val = (sel: string) => String((row.querySelector(sel) as HTMLInputElement | null)?.value || '').trim();
    return {
      id: String((prevSlides[i] || {}).id || `slide-${Date.now()}-${i}`),
      image: val('input[name^="hero_image_"]'),
      location: val('input[name^="hero_location_"]'),
      caption: val('input[name^="hero_caption_"]')
    };
  });
}

function settingsFormHtml(sub: string): string {
  const s = state.content.settings || {};

  if (sub === 'brand') {
    return `
      <div class="notice-bar">Here you change your <strong>Business Name</strong>. After changing it, press the gold <strong>Save Settings Live</strong> button (top or bottom of this page) — your name updates in the top header, footer, opening screen, browser tab and website text within ~15 seconds.</div>
      <div class="box">
        <h4>Business Name &amp; Tagline</h4>
        ${fieldHtml('Business / Website Name', 'siteName', s.siteName, { ph: 'e.g. My Kashmir Travels', help: 'Type your exact business name as you want visitors to read it.' })}
        <div class="grid-2">
          ${fieldHtml('Short Name (optional)', 'companyShort', s.companyShort, { ph: 'Leave blank to use Business Name' })}
          ${fieldHtml('Tagline / Slogan', 'tagline', s.tagline, { ph: 'e.g. Discover Kashmir – Paradise on Earth.' })}
        </div>
        ${singleImageHtml('Main Logo Image (leave blank to use your default logo)', 'logoUrl', s.logoUrl || '', 'brand-logo', 'Your new logo is shown in the website header, phone menu, footer and intro screen. Upload a square logo or paste its image link to replace it.')}
        ${singleImageHtml('Favicon (browser tab icon — optional)', 'faviconUrl', s.faviconUrl || '', 'brand-fav', 'Shown in the browser tab icon.', '/favicon.svg or https://...')}
      </div>
      <div class="box">
        <h4>Brand Colours</h4>
        <p class="muted-sm" style="margin-bottom:12px">Used for buttons, headers and highlights across the public website.</p>
        <div class="color-grid">
          ${colorInputHtml('Main Emerald Colour', 'brandPrimary', s.brandPrimary || '#0E3B2E')}
          ${colorInputHtml('Gold Accent Colour', 'brandGold', s.brandGold || '#C99A3B')}
          ${colorInputHtml('Mountain Accent Colour', 'brandMountain', s.brandMountain || '#2D5D7C')}
          ${colorInputHtml('Ivory Background Tint', 'brandIvory', s.brandIvory || '#F7F5EF')}
        </div>
      </div>
    `;
  }

  if (sub === 'contact') {
    return `
      <div class="notice-bar">These details appear in the header, phone menu, footer, contact page, homepage bottom and floating icons on screen.</div>
      <div class="box">
        <h4>Phone, WhatsApp &amp; Email</h4>
        <div class="grid-2">
          ${fieldHtml('Phone Number Shown to Visitors', 'contactPhone', s.contactPhone, { ph: '+91 98765 43210', help: 'Shown on Contact page, header and "Call Now" links.' })}
          ${fieldHtml('Email Address', 'contactEmail', s.contactEmail, { ph: 'talibstourtravels@gmail.com', help: 'Your public contact email — shown everywhere on the website: Contact page, homepage bottom section, top bar (desktop), phone menu, footer and booking email button.' })}
        </div>
        <div class="grid-2">
          ${fieldHtml('WhatsApp Number (without + is fine)', 'whatsappNumber', s.whatsappNumber, { ph: 'e.g. 9876543210', help: 'Enter 10-digit Indian mobile number, or full number with country code like 919876543210.' })}
          ${fieldHtml('Country Code (digits only)', 'whatsappCountryCode', s.whatsappCountryCode || '91', { ph: '91', help: '91 for India. Leave as 91 for Indian numbers.' })}
        </div>
        ${toggleHtml('Enable WhatsApp Buttons', 'whatsappEnabled', s.whatsappEnabled !== false, 'Turn this on so floating WhatsApp button and "Enquire on WhatsApp" buttons work.')}
        ${fieldHtml('Default WhatsApp Greeting Message', 'whatsappDefaultMessage', s.whatsappDefaultMessage, { type: 'textarea', ph: 'Assalam-o-Alaikum! I would like to enquire about Kashmir tour packages.' })}
      </div>
      <div class="box">
        <h4>Facebook, YouTube &amp; Instagram Links</h4>
        <p class="muted-sm" style="margin:0 0 12px">These show as round social icons on your website — floating on the screen right next to your WhatsApp icon, on the homepage bottom, in the phone menu and in the footer. Paste full links starting with https:// (copy from your browser's top address bar).</p>
        <div class="grid-2">
          ${fieldHtml('Facebook Link', 'socialFacebook', s.socialFacebook, { ph: 'https://www.facebook.com/share/...', help: 'Your Facebook page link — leave empty to hide the Facebook icon.' })}
          ${fieldHtml('YouTube Link', 'socialYoutube', s.socialYoutube, { ph: 'https://www.youtube.com/@yourchannel', help: 'Example: https://www.youtube.com/@TalibTours — leave empty to hide the YouTube icon.' })}
        </div>
        ${fieldHtml('Instagram Link', 'socialInstagram', s.socialInstagram, { ph: 'https://www.instagram.com/yourpage', help: 'Example: https://www.instagram.com/talibtours — leave empty to hide the Instagram icon.' })}
      </div>
      <div class="box">
        <h4>Office Address, Hours &amp; Map</h4>
        ${fieldHtml('Office / Business Address', 'businessAddress', s.businessAddress, { type: 'textarea' })}
        <div class="grid-2">
          ${fieldHtml('Business Hours Text', 'businessHours', s.businessHours, { ph: 'Mon–Sun, 9:00 AM – 8:00 PM' })}
          ${fieldHtml('Google Maps Directions Link', 'mapsLink', s.mapsLink, { help: 'Button link "Directions on Google Maps".' })}
        </div>
        ${fieldHtml('Google Maps Embed Link (the map box on Contact page)', 'mapsEmbedUrl', s.mapsEmbedUrl || '', { ph: 'https://www.google.com/maps?q=...&output=embed', help: 'Interactive map on Contact page — keep the default or paste a link containing google.com/maps.' })}
      </div>
    `;
  }

  if (sub === 'hero') {
    const slides = Array.isArray(s.heroSlides) ? s.heroSlides.slice() : [];
    currentHeroSlidesDraft = slides;
    return `
      <div class="box">
        <h4>Homepage Big Heading</h4>
        ${fieldHtml('Hero Kicker (small top line)', 'heroKicker', s.heroKicker, { ph: 'e.g. Handcrafted Kashmir Holidays' })}
        ${fieldHtml('Main Hero Heading (big title)', 'homepageHeading', s.homepageHeading)}
        ${fieldHtml('Hero Description', 'homepageDescription', s.homepageDescription, { type: 'textarea' })}
      </div>
      <div class="box">
        <div class="box-head">
          <div><h4>Hero Slideshow Photos</h4><p>Large full-screen banner photos at the top of your homepage.</p></div>
          <button type="button" class="btn btn-outline btn-sm" data-action="add-hero-slide">+ Add Slide</button>
        </div>
        <div id="hero-slides-box">${heroSlidesRowsHtml(slides)}</div>
      </div>
      <div class="box">
        <h4>Intro Section ("Why Choose Us")</h4>
        ${fieldHtml('Intro Heading', 'introHeading', s.introHeading)}
        ${fieldHtml('Intro Text (separate paragraphs with an empty line)', 'introText', s.introText, { type: 'textarea' })}
      </div>
    `;
  }

  if (sub === 'offers') {
    return `
      <div class="box">
        <h4>Special Offers Banner (Homepage)</h4>
        ${fieldHtml('Offer Badge Label', 'offerBadge', s.offerBadge)}
        ${fieldHtml('Offer Title (leave blank to hide offer banner on homepage)', 'offerTitle', s.offerTitle)}
        ${fieldHtml('Offer Details', 'offerText', s.offerText, { type: 'textarea' })}
        ${fieldHtml('Offer Small Note', 'offerNote', s.offerNote)}
        ${singleImageHtml('Offer Photo', 'offerImage', s.offerImage || '', 'offer-img')}
      </div>
      <div class="box">
        <h4>Stats Bar (4 numbers on homepage &amp; About page)</h4>
        <div class="grid-4">
          ${fieldHtml('Travellers', 'statsTravellers', s.statsTravellers)}
          ${fieldHtml('Rating', 'statsRating', s.statsRating)}
          ${fieldHtml('Experience', 'statsExperience', s.statsExperience)}
          ${fieldHtml('Support', 'statsSupport', s.statsSupport)}
        </div>
      </div>
    `;
  }

  if (sub === 'pages') {
    const trustText = Array.isArray(s.aboutTrust) ? s.aboutTrust.join('\n') : String(s.aboutTrust || '');
    const polFields = (
      fieldHtml('Privacy Policy Content (use ## for headings)', 'privacyPolicy', s.privacyPolicy || '', { type: 'textarea' }) +
      fieldHtml('Terms & Conditions Content', 'termsContent', s.termsContent || '', { type: 'textarea' })
    ).replace(/rows="3"/g, 'rows="10"');
    return `
      <div class="box">
        <h4>About Page — Text &amp; Photos</h4>
        ${fieldHtml('Who We Are / About Intro (separate paragraphs with an empty line)', 'aboutIntro', s.aboutIntro, { type: 'textarea' })}
        <div class="grid-2">
          ${singleImageHtml('About Photo 1 (portrait)', 'aboutImage1', s.aboutImage1 || '', 'about-img-1')}
          ${singleImageHtml('About Photo 2 (landscape)', 'aboutImage2', s.aboutImage2 || '', 'about-img-2')}
        </div>
        ${fieldHtml('Our Mission Text', 'aboutMission', s.aboutMission, { type: 'textarea' })}
        ${fieldHtml('Our Vision Text', 'aboutVision', s.aboutVision, { type: 'textarea' })}
        ${fieldHtml('Promise / Trust Points (one per line — also shown on homepage Why Choose Us)', 'aboutTrustLines', trustText, { type: 'textarea', help: 'Format: Title — Short explanation (use a dash — between title and text). One promise per line.' })}
        ${fieldHtml('Customer Satisfaction Commitment', 'aboutCommitment', s.aboutCommitment, { type: 'textarea' })}
        ${fieldHtml('Local Tourism Expertise Text', 'aboutExpertise', s.aboutExpertise, { type: 'textarea' })}
      </div>
      <div class="box">
        <h4>Transportation &amp; Hotels Page Intros</h4>
        ${fieldHtml('Transportation Page Intro (subtitle under banner)', 'transportIntro', s.transportIntro, { type: 'textarea' })}
        ${fieldHtml('Hotels Page Intro (subtitle under banner)', 'hotelsIntro', s.hotelsIntro, { type: 'textarea' })}
      </div>
      <details class="box">
        <summary style="cursor:pointer;font-weight:700;color:#0E3B2E;font-size:15px">Privacy Policy &amp; Terms &amp; Conditions Text (click to open and edit)</summary>
        <div style="margin-top:14px">${polFields}</div>
      </details>
    `;
  }

  // footer
  return `
    <div class="box">
      <h4>Bottom Call-to-Action Section</h4>
      ${fieldHtml('CTA Heading', 'ctaTitle', s.ctaTitle)}
      ${fieldHtml('CTA Text', 'ctaText', s.ctaText, { type: 'textarea' })}
    </div>
    <div class="box">
      <h4>Footer Text &amp; Social Media Links</h4>
      ${fieldHtml('Footer About Paragraph (the Business Name inside it updates automatically)', 'footerAbout', s.footerAbout, { type: 'textarea' })}
      ${fieldHtml('Footer Bottom Small Note', 'footerNote', s.footerNote)}
      <div class="grid-2">
        ${fieldHtml('Instagram Link', 'socialInstagram', s.socialInstagram, { ph: 'https://instagram.com/yourpage' })}
        ${fieldHtml('Facebook Link', 'socialFacebook', s.socialFacebook, { ph: 'https://facebook.com/yourpage' })}
        ${fieldHtml('YouTube Link', 'socialYoutube', s.socialYoutube, { ph: 'https://youtube.com/@...' })}
        ${fieldHtml('X / Twitter Link', 'socialTwitter', s.socialTwitter, { ph: 'https://x.com/...' })}
        ${fieldHtml('LinkedIn Link', 'socialLinkedin', s.socialLinkedin, { ph: 'https://linkedin.com/...' })}
      </div>
    </div>
  `;
}

function colorInputHtml(label: string, name: string, val: string): string {
  return `<div class="color-field">
    <label>${esc(label)}</label>
    <div class="color-row">
      <input type="color" class="color-swatch" value="${esc(/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#0E3B2E')}" aria-label="${esc(label)} colour picker"/>
      <input type="text" name="${esc(name)}" value="${esc(val)}"/>
    </div>
  </div>`;
}

function applySettingsFormToState(sub: string, form: HTMLFormElement): void {
  if (!state.content) return;
  if (!state.content.settings) state.content.settings = {};
  const fd = new FormData(form);
  const str = (k: string) => String(fd.get(k) || '').trim();
  const next = { ...state.content.settings };

  if (sub === 'brand') {
    next.siteName = str('siteName') || next.siteName || 'Talib Tours and Travels';
    next.companyShort = str('companyShort') || next.siteName;
    next.tagline = str('tagline');
    next.logoUrl = str('logoUrl');
    next.faviconUrl = str('faviconUrl');
    next.brandPrimary = str('brandPrimary') || '#0E3B2E';
    next.brandGold = str('brandGold') || '#C99A3B';
    next.brandMountain = str('brandMountain') || '#2D5D7C';
    next.brandIvory = str('brandIvory') || '#F7F5EF';
  } else if (sub === 'contact') {
    next.contactPhone = str('contactPhone');
    next.contactEmail = str('contactEmail');
    next.whatsappNumber = str('whatsappNumber');
    next.whatsappCountryCode = str('whatsappCountryCode') || '91';
    next.whatsappEnabled = fd.get('whatsappEnabled') === 'on';
    next.whatsappDefaultMessage = str('whatsappDefaultMessage');
    next.businessAddress = str('businessAddress');
    next.businessHours = str('businessHours');
    next.mapsLink = str('mapsLink');
    next.mapsEmbedUrl = str('mapsEmbedUrl') || next.mapsEmbedUrl;
    next.socialFacebook = str('socialFacebook');
    next.socialYoutube = str('socialYoutube');
    next.socialInstagram = str('socialInstagram');
  } else if (sub === 'hero') {
    next.heroKicker = str('heroKicker');
    next.homepageHeading = str('homepageHeading');
    next.homepageDescription = str('homepageDescription');
    next.heroSlides = readHeroSlidesFromDom(form).filter((s: any) => s.image);
    next.introHeading = str('introHeading');
    next.introText = str('introText');
  } else if (sub === 'offers') {
    next.offerBadge = str('offerBadge');
    next.offerTitle = str('offerTitle');
    next.offerText = str('offerText');
    next.offerNote = str('offerNote');
    next.offerImage = str('offerImage');
    next.statsTravellers = str('statsTravellers');
    next.statsRating = str('statsRating');
    next.statsExperience = str('statsExperience');
    next.statsSupport = str('statsSupport');
  } else if (sub === 'pages') {
    next.aboutIntro = str('aboutIntro');
    next.aboutMission = str('aboutMission');
    next.aboutVision = str('aboutVision');
    next.aboutTrust = splitLines(str('aboutTrustLines'));
    next.aboutCommitment = str('aboutCommitment');
    next.aboutExpertise = str('aboutExpertise');
    next.aboutImage1 = str('aboutImage1');
    next.aboutImage2 = str('aboutImage2');
    next.transportIntro = str('transportIntro');
    next.hotelsIntro = str('hotelsIntro');
    next.privacyPolicy = String(fd.get('privacyPolicy') || '');
    next.termsContent = String(fd.get('termsContent') || '');
  } else if (sub === 'footer') {
    next.ctaTitle = str('ctaTitle');
    next.ctaText = str('ctaText');
    next.footerAbout = str('footerAbout');
    next.footerNote = str('footerNote');
    next.socialInstagram = str('socialInstagram');
    next.socialFacebook = str('socialFacebook');
    next.socialYoutube = str('socialYoutube');
    next.socialTwitter = str('socialTwitter');
    next.socialLinkedin = str('socialLinkedin');
  }

  state.content.settings = next;
}

async function saveSettingsForm(sub: string, form: HTMLFormElement): Promise<boolean> {
  if (state.saving) return false;
  applySettingsFormToState(sub, form);
  const ok = await persistContent('Settings saved! Your live website updates automatically in ~15 seconds.');
  if (ok) {
    state.settingsDirty = false;
    state.settingsSaveError = '';
    try { state.settingsLastSavedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }); } catch { state.settingsLastSavedAt = ''; }
  } else {
    state.settingsSaveError = 'Saving failed — your changes were NOT saved to the database. Please check your internet connection and press Save Settings Live again.';
  }
  return ok;
}
