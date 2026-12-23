/* ============================================================================
 * SKT Online Admin — Screen & List Renderers
 * ============================================================================ */

function render() {
  if (!IS_CONFIGURED) {
    renderUnconfigured();
    ensureGlobalInputs();
    return;
  }
  if (state.booting) {
    document.body.innerHTML = `<div class="boot-screen"><div class="boot-card">${logoSvg(52)}<p>Opening Admin Panel…</p></div></div>` + `<div id="modal-root"></div>`;
    ensureGlobalInputs();
    return;
  }
  if (!state.user || !state.isAdmin) {
    renderAuthScreen();
    ensureGlobalInputs();
    return;
  }
  renderDashboard();
  ensureGlobalInputs();
}

function renderUnconfigured() {
  document.body.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="brand-badge">${logoSvg(48)}</div>
        <div class="tag-pill">Online Admin Dashboard</div>
        <h1>Talib Tours and Travels</h1>
        <p class="sub">The online dashboard is being connected to its secure database.</p>
        <div class="setup-note">
          <strong>Owner setup note:</strong> This dashboard uses real account sign-in and database permissions. It activates automatically once your Supabase connection is saved. Guest bookings and private phone numbers are never stored publicly.
        </div>
      </div>
    </div>`;
}

function renderAuthScreen() {
  const emailDefault = esc(state.authMode === 'login' ? 'talib@toursandtravels.com' : (state.lastLoginEmail || 'talib@toursandtravels.com'));
  let inner = '';

  if (state.authMode === 'recovery') {
    inner = `
      <div class="tag-pill">Account Recovery</div>
      <h1>Set a New Password</h1>
      <p class="sub">Enter a new strong password for your admin account.</p>
      <form data-form="recovery" class="auth-form">
        <div class="field"><label>New Password</label><input type="password" name="password" required minlength="8" placeholder="Minimum 8 characters" autocomplete="new-password"/></div>
        <div class="field"><label>Confirm Password</label><input type="password" name="confirm" required minlength="8" placeholder="Type it again" autocomplete="new-password"/></div>
        <button type="submit" class="btn btn-gold btn-block btn-lg">Save New Password</button>
      </form>`;
  } else if (state.authMode === 'forgot') {
    inner = `
      <div class="tag-pill">Password Help</div>
      <h1>Reset Password</h1>
      <p class="sub">Forgot your admin password? Here is the honest way back in.</p>
      <div class="info-banner" style="text-align:left;line-height:1.6">
        <strong>Please know:</strong> Free Supabase projects do <strong>not</strong> always deliver password-reset emails to inboxes (built-in email has strict limits and no custom mail service is connected).<br/><br/>
        <strong>Fastest guaranteed way for the owner:</strong>
        <ol style="margin:8px 0 0 18px;padding:0">
          <li>Open your <strong>Supabase Dashboard</strong> and select your website project.</li>
          <li>Go to <strong>Authentication → Users</strong> and click your admin user's email.</li>
          <li>Click the <strong>⋯ (three dots)</strong> menu or <strong>Edit / Update password</strong>, type a new password you choose, and save.</li>
          <li>Come back here and sign in with your new password.</li>
        </ol>
      </div>
      ${state.recoveryNotice ? `<div class="info-banner">${esc(state.recoveryNotice)}</div>` : ''}
      <details class="notes-box" style="margin-top:14px;text-align:left">
        <summary>Or try requesting an email link anyway</summary>
        <form data-form="forgot" class="auth-form" style="margin-top:12px">
          <div class="field"><label>Admin Email</label><input type="email" name="email" required value="${emailDefault}" placeholder="you@example.com" autocomplete="email"/></div>
          <button type="submit" class="btn btn-emerald btn-block">Send Recovery Request to Supabase</button>
        </form>
      </details>
      <p class="switch-auth"><button type="button" class="link-btn" data-action="auth-mode" data-mode="login">← Back to Sign In</button></p>`;
  } else {
    inner = `
      <div class="tag-pill">Owner Only · Protected by Supabase</div>
      <h1>Admin Sign In</h1>
      <p class="sub">Manage packages, prices, photos, settings and guest enquiries.</p>
      ${state.loginError ? `<div class="error-banner">${esc(state.loginError)}</div>` : ''}
      <form data-form="login" class="auth-form">
        <div class="field">
          <label for="login-email">Admin Email</label>
          <input id="login-email" type="email" name="email" required value="${emailDefault}" placeholder="talib@toursandtravels.com" autocomplete="email"/>
        </div>
        <div class="field">
          <label for="login-password">Password</label>
          <input id="login-password" type="password" name="password" required placeholder="Enter your password" autocomplete="current-password"/>
        </div>
        <div class="form-between">
          <button type="button" class="link-btn" data-action="auth-mode" data-mode="forgot">Forgot password?</button>
          <button type="button" class="link-btn" data-action="toggle-pw">Show password</button>
        </div>
        <button type="submit" class="btn btn-gold btn-block btn-lg" ${state.loadingInitial ? 'disabled' : ''}>${state.loadingInitial ? 'Signing in…' : 'Sign In to Dashboard'}</button>
      </form>`;
  }

  document.body.innerHTML = `
    <div class="auth-page">
      <div class="auth-card">
        <div class="brand-badge">${logoSvg(48)}</div>
        <div class="brand-eyebrow">${esc(String((state.content && state.content.settings && state.content.settings.siteName) || 'Talib Tours and Travels'))}</div>
        ${inner}
        <div class="auth-foot">🔒 Secured by Supabase Login &amp; Database Row-Level Security. Your guest phone numbers are never public.</div>
      </div>
      <div id="modal-root"></div>
    </div>`;
  renderToasts();
}

function renderDashboard() {
  const curTab = TABS.find((t) => t.id === state.tab) || TABS[0];
  const newCount = state.enquiries.filter((e) => e.status === 'new').length;
  const navHtml = TABS.map((t) => `
    <button type="button" class="nav-item ${state.tab === t.id ? 'active' : ''}" data-action="nav" data-tab="${t.id}">
      <span class="nav-ico">${iconSvg(t.icon)}</span>
      <span>${esc(t.label)}</span>
      ${t.id === 'enquiries' ? `<span class="nav-badge" id="nav-enquiry-badge" style="${newCount > 0 ? '' : 'display:none'}">${newCount}</span>` : ''}
    </button>`).join('');

  document.body.innerHTML = `
    <div class="dash-shell">
      <div class="side-backdrop ${state.mobileNavOpen ? 'show' : ''}" data-action="close-mobile-nav"></div>
      <aside class="sidebar ${state.mobileNavOpen ? 'mobile-open' : ''}">
        <div class="side-brand">
          ${logoSvg(42)}
          <div>
            <div class="side-title">${esc(String((state.content && state.content.settings && state.content.settings.siteName) || 'Talib Tours and Travels'))}</div>
            <div class="side-sub">Website Control Panel</div>
          </div>
        </div>
        <nav class="side-nav">${navHtml}</nav>
        <div class="side-foot">
          <a class="view-site-link" href="${esc(CONFIG.siteUrl)}/" target="_blank" rel="noopener">${iconSvg('eye')} View My Website ↗</a>
          <div class="side-user">
            <div class="side-email" title="${esc(state.user?.email || '')}">${esc(state.user?.email || 'Admin')}</div>
            <button type="button" class="logout-btn" data-action="logout">Sign out</button>
          </div>
        </div>
      </aside>
      <div class="main-wrap">
        <header class="topbar">
          <div class="topbar-left">
            <button type="button" class="hamburger" data-action="open-mobile-nav" aria-label="Open menu">☰</button>
            <div>
              <h2 class="topbar-title">${esc(curTab.label)}</h2>
              <p class="topbar-sub">${esc(curTab.sub)}</p>
            </div>
          </div>
          <div class="topbar-right">
            <span id="save-pill" class="status-pill status-ok">✓ Live Sync On</span>
            <a class="btn btn-outline btn-sm hide-mobile" href="${esc(CONFIG.siteUrl)}/" target="_blank" rel="noopener">Open Website ↗</a>
            <button type="button" class="btn btn-outline btn-sm hide-mobile" data-action="logout">Sign Out</button>
          </div>
        </header>
        <main id="view-root" class="view-root"></main>
      </div>
    </div>
    <div id="modal-root"></div>
  `;
  renderMainOnly();
  updateSavePill();
  startAutoRefreshLoop();
  ensureGlobalInputs();
}

function renderMainOnly() {
  const root = document.getElementById('view-root');
  if (!root || !state.isAdmin) return;
  // Active nav highlight without rebuilding sidebar (keeps badge & scroll stable)
  document.querySelectorAll('.nav-item').forEach((el) => {
    el.classList.toggle('active', el.getAttribute('data-tab') === state.tab);
  });

  if (state.tab === 'overview') root.innerHTML = overviewHtml();
  else if (state.tab === 'enquiries') root.innerHTML = enquiriesViewHtml();
  else if (COL_META[state.tab]) {
    root.innerHTML = collectionViewHtml(state.tab);
  } else if (state.tab === 'settings') {
    root.innerHTML = settingsViewHtml();
    currentHeroSlidesDraft = null;
  } else if (state.tab === 'security') {
    root.innerHTML = securityHtml();
  }
  renderToasts();
}

/* -------------------------------- Overview -------------------------------- */

function overviewHtml(): string {
  const c = state.content || { packages: [], destinations: [], hotels: [], vehicles: [] };
  const stats = [
    { label: 'Packages Live', val: (c.packages || []).filter((p: any) => p.enabled !== false).length, sub: `${(c.packages || []).length} total packages`, tab: 'packages', color: 'emerald' },
    { label: 'Destinations Live', val: (c.destinations || []).filter((d: any) => d.enabled !== false).length, sub: `${(c.destinations || []).length} total destinations`, tab: 'destinations', color: 'gold' },
    { label: 'Hotel Listings', val: (c.hotels || []).filter((h: any) => h.enabled !== false).length, sub: `${(c.hotels || []).length} in hotel showcase`, tab: 'hotels', color: 'blue' },
    { label: 'Vehicles Active', val: (c.vehicles || []).filter((v: any) => v.enabled !== false).length, sub: `${(c.vehicles || []).length} transport options`, tab: 'vehicles', color: 'purple' },
    { label: 'Testimonials Live', val: (c.testimonials || []).filter((t: any) => t.enabled !== false).length, sub: `${(c.testimonials || []).length} on file`, tab: 'testimonials', color: 'gold' },
    { label: 'FAQs Live', val: (c.faqs || []).filter((f: any) => f.enabled !== false).length, sub: `${(c.faqs || []).length} questions saved`, tab: 'faqs', color: 'emerald' },
    { label: 'Articles Published', val: (c.blogPosts || []).filter((b: any) => b.enabled !== false).length, sub: `${(c.blogPosts || []).length} posts in editor`, tab: 'blogPosts', color: 'blue' },
    { label: 'New Enquiries', val: state.enquiries.filter((e) => e.status === 'new').length, sub: 'waiting for reply', tab: 'enquiries', color: 'purple' }
  ];
  const newEnqs = state.enquiries.filter((e) => e.status === 'new').length;
  const recent = state.enquiries.slice(0, 4);

  return `
    <div class="welcome-banner">
      <div>
        <h3>Assalam-o-Alaikum, Welcome Back!</h3>
        <p>Edit anything below and save — your live website on GitHub Pages updates within ~15 seconds.</p>
      </div>
      <a href="${esc(CONFIG.siteUrl)}/" target="_blank" rel="noopener" class="btn btn-gold">Visit Live Website ↗</a>
    </div>

    <div class="stat-grid">
      ${stats.map((s) => `
        <button type="button" class="stat-card stat-${s.color}" data-action="nav" data-tab="${s.tab}">
          <div class="stat-val">${s.val}</div>
          <div class="stat-label">${esc(s.label)}</div>
          <div class="stat-sub">${esc(s.sub)}</div>
        </button>`).join('')}
    </div>

    <div class="overview-two">
      <div class="panel-card">
        <div class="panel-head">
          <h3>Enquiries Summary</h3>
          <button type="button" class="link-btn" data-action="nav" data-tab="enquiries">Open Inbox →</button>
        </div>
        <div class="enq-mini-stats">
          <div class="enq-mini-box gold-bg">
            <div class="enq-mini-val">${newEnqs}</div>
            <div class="enq-mini-label">New enquiries waiting for you</div>
          </div>
          <div class="enq-mini-box em-bg">
            <div class="enq-mini-val">${state.enquiries.length}</div>
            <div class="enq-mini-label">Total saved enquiries</div>
          </div>
        </div>
        <p class="muted-sm" style="margin-top:12px">Guest enquiries from your website's booking and contact forms are saved privately here. Only logged-in admin accounts can read them.</p>
      </div>

      <div class="panel-card">
        <h3 style="margin-bottom:12px">Quick Shortcuts</h3>
        <div class="quick-grid">
          <button type="button" class="quick-btn" data-action="add-item" data-col="packages">＋ Add New Package</button>
          <button type="button" class="quick-btn" data-action="add-item" data-col="blogPosts">✍ Write Blog Post</button>
          <button type="button" class="quick-btn" data-action="add-item" data-col="faqs">❓ Add FAQ</button>
          <button type="button" class="quick-btn" data-action="goto-settings" data-sub="brand">🏢 Change Business Name</button>
          <button type="button" class="quick-btn" data-action="goto-settings" data-sub="contact">📱 Update Phone / WhatsApp</button>
          <button type="button" class="quick-btn" data-action="goto-settings" data-sub="hero">🖼 Change Homepage Banner</button>
          <button type="button" class="quick-btn" data-action="nav" data-tab="enquiries">📬 Check Guest Enquiries</button>
        </div>
      </div>
    </div>

    <div class="panel-card" style="margin-top:20px">
      <div class="panel-head">
        <h3>Latest Guest Enquiries</h3>
        <button type="button" class="btn btn-outline btn-sm" data-action="refresh-enquiries">${iconSvg('refresh')} Refresh</button>
      </div>
      ${recent.length ? `<div class="recent-list">${recent.map((e) => enqRowCompactHtml(e)).join('')}</div>` : `<p class="muted-sm" style="padding:8px 0">No guest enquiries yet. New enquiries from the website's booking &amp; contact forms will appear here.</p>`}
    </div>
  `;
}

function enqRowCompactHtml(e: any): string {
  return `<div class="recent-row">
    <div>
      <div style="font-weight:700;color:#0E3B2E">${esc(e.name || 'Guest')} <span class="muted-sm">· ${esc(e.phone || '')}</span></div>
      <div class="muted-sm">${esc(e.package_name || e.destination || (e.kind === 'contact' ? 'General Question' : 'Tour Enquiry'))} · ${esc(timeAgo(e.created_at))}</div>
    </div>
    <span class="status-tag st-${esc(e.status || 'new')}">${esc(statusLabel(e.status))}</span>
  </div>`;
}

/* -------------------------------- Enquiries -------------------------------- */

const ENQUIRY_STATUSES = ['new', 'contacted', 'confirmed', 'completed', 'cancelled'];

function statusLabel(st: string): string {
  const map: Record<string, string> = { new: 'New', contacted: 'Contacted', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', booked: 'Confirmed', closed: 'Completed' };
  return map[st] || 'New';
}

function statusOptionsHtml(current: string): string {
  const cur = current || 'new';
  const list = ENQUIRY_STATUSES.indexOf(cur) >= 0 ? ENQUIRY_STATUSES : ENQUIRY_STATUSES.concat([cur]);
  return list.map((s) => `<option value="${s}" ${cur === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('');
}

function enquiryWaLink(e: any): string {
  let digits = String(e.phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  else if (digits.length === 11 && digits.startsWith('0')) digits = '91' + digits.slice(1);
  const msg = `Assalam-o-Alaikum ${e.name || ''} Sahab! Replying to your Kashmir trip enquiry with Talib Tours and Travels. `.trim();
  return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}

function enquiriesViewHtml(): string {
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'new', label: 'New' },
    { id: 'contacted', label: 'Contacted' },
    { id: 'confirmed', label: 'Confirmed' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' }
  ];
  const countFor = (f: string) => f === 'all' ? state.enquiries.length : state.enquiries.filter((e) => e.status === f).length;

  return `
    <div class="toolbar-row">
      <div class="filter-pills">
        ${filters.map((f) => `<button type="button" class="fpill ${state.enquiryFilter === f.id ? 'active' : ''}" data-action="enquiry-filter" data-filter="${f.id}">${esc(f.label)} (${countFor(f.id)})</button>`).join('')}
      </div>
      <input type="text" class="search-input enq-search-top" id="enq-search" placeholder="Search guest name, phone or package…" value="${esc(state.search)}"/>
      <div class="btn-row">
        <label class="auto-label"><input type="checkbox" id="auto-refresh-toggle" ${state.autoRefresh ? 'checked' : ''}/> Auto-refresh</label>
        <button type="button" class="btn btn-emerald btn-sm" data-action="refresh-enquiries">${iconSvg('refresh')} ${state.loadingEnquiries ? 'Loading…' : 'Refresh'}</button>
      </div>
    </div>
    <div id="enquiry-list-box">${enquiryCardsHtml()}</div>
  `;
}

function enquiryCardsHtml(): string {
  const q = state.search.trim().toLowerCase();
  const filtered = state.enquiries.filter((e) => {
    if (state.enquiryFilter !== 'all' && (e.status || 'new') !== state.enquiryFilter) return false;
    if (!q) return true;
    const hay = `${e.name || ''} ${e.phone || ''} ${e.email || ''} ${e.package_name || ''} ${e.destination || ''} ${e.message || ''}`.toLowerCase();
    return hay.includes(q);
  });
  if (!filtered.length) {
    return `<div class="empty-box"><h4>${state.enquiries.length ? 'No enquiries match this filter' : 'No guest enquiries yet'}</h4><p>${state.enquiries.length ? 'Try selecting "All" above.' : 'New booking and contact messages from your website will appear here automatically.'}</p></div>`;
  }
  return filtered.map((e) => {
    const dates = [e.arrival_date, e.departure_date].filter(Boolean).join(' → ');
    const guests = [e.adults ? `${e.adults} Adults` : '', e.children ? `${e.children} Children` : ''].filter(Boolean).join(', ');
    return `<article class="enq-card ${e.status === 'new' ? 'enq-new' : ''}">
      <div class="enq-top">
        <div class="btn-row">
          <span class="status-tag st-${esc(e.status || 'new')}">${esc(statusLabel(e.status || 'new'))}</span>
          <span class="kind-tag">${e.kind === 'contact' ? 'Contact Message' : 'Trip Booking'}</span>
        </div>
        <time class="muted-sm" datetime="${esc(e.created_at || '')}">${esc(timeAgo(e.created_at))}</time>
      </div>
      <div class="enq-body-grid">
        <div>
          <h4 class="enq-name">${esc(e.name || 'Guest')}</h4>
          <div class="enq-contact">
            <a href="tel:${esc(String(e.phone || '').replace(/[^0-9+]/g, ''))}" class="contact-chip">${iconSvg('phone')} ${esc(e.phone || '')}</a>
            <a href="${esc(enquiryWaLink(e))}" target="_blank" rel="noopener" class="contact-chip wa-chip">${iconSvg('whatsapp')} Reply on WhatsApp</a>
            ${e.email ? `<a href="mailto:${esc(e.email)}" class="contact-chip">${esc(e.email)}</a>` : ''}
          </div>
          <div class="enq-facts">
            ${e.package_name ? `<div><strong>Package:</strong> ${esc(e.package_name)}</div>` : ''}
            ${e.destination ? `<div><strong>Destination:</strong> ${esc(e.destination)}</div>` : ''}
            ${dates ? `<div><strong>Dates:</strong> ${esc(dates)}</div>` : ''}
            ${guests ? `<div><strong>Travellers:</strong> ${esc(guests)}</div>` : ''}
            ${e.hotel_category ? `<div><strong>Hotel Category:</strong> ${esc(e.hotel_category)}</div>` : ''}
          </div>
          ${e.message ? `<div class="enq-msg">${esc(e.message)}</div>` : ''}
          <details class="notes-box">
            <summary>Private Notes ${e.notes ? '(1 note saved)' : '(only you can see)'}</summary>
            <textarea id="note-${esc(e.id)}" rows="2" placeholder="Write notes about your phone call, quote shared, payment status…">${esc(e.notes || '')}</textarea>
            <button type="button" class="btn btn-outline btn-sm" style="margin-top:8px" data-action="save-note" data-id="${esc(e.id)}">Save Note</button>
          </details>
        </div>
        <div class="enq-side">
          <label class="muted-sm" style="display:block;margin-bottom:4px">Update Status</label>
          <select class="status-select" data-enq-id="${esc(e.id)}">
            ${statusOptionsHtml(e.status || 'new')}
          </select>
          <button type="button" class="btn btn-danger-ghost btn-sm" style="margin-top:10px;width:100%" data-action="delete-enquiry" data-id="${esc(e.id)}">${iconSvg('trash')} Delete</button>
        </div>
      </div>
    </article>`;
  }).join('');
}

/* ----------------------------- Content Collection Lists ----------------------------- */

const COL_META: Record<string, { noun: string; plural: string; btn: string }> = {
  packages: { noun: 'Package', plural: 'Packages', btn: 'Add New Package' },
  destinations: { noun: 'Destination', plural: 'Destinations', btn: 'Add New Destination' },
  hotels: { noun: 'Hotel', plural: 'Hotels', btn: 'Add New Hotel' },
  vehicles: { noun: 'Vehicle', plural: 'Vehicles', btn: 'Add New Vehicle' },
  testimonials: { noun: 'Testimonial', plural: 'Testimonials', btn: 'Add New Testimonial' },
  faqs: { noun: 'FAQ', plural: 'FAQs', btn: 'Add New FAQ' },
  blogPosts: { noun: 'Blog Post', plural: 'Blog Posts', btn: 'Write New Post' }
};

function collectionViewHtml(col: string): string {
  const meta = COL_META[col];
  const arr = (state.content && state.content[col]) || [];
  const cats = Array.from(new Set(arr.map((x: any) => String(x.category || '')).filter(Boolean)));

  return `
    <div class="col-toolbar">
      <div class="toolbar-row">
        <input type="text" class="search-input" id="list-search" placeholder="Search ${esc(meta.plural.toLowerCase())}…" value="${esc(state.search)}" data-search-col="${esc(col)}"/>
        <div class="btn-row">
          <button type="button" class="btn btn-gold" data-action="add-item" data-col="${esc(col)}">${iconSvg('plus')} ${esc(meta.btn)}</button>
        </div>
      </div>
      <div class="filter-row">
        <div class="filter-pills">
          <button type="button" class="fpill ${state.listFilter === 'all' ? 'active' : ''}" data-action="list-filter" data-filter="all">All (${arr.length})</button>
          <button type="button" class="fpill ${state.listFilter === 'enabled' ? 'active' : ''}" data-action="list-filter" data-filter="enabled">Visible on site</button>
          <button type="button" class="fpill ${state.listFilter === 'disabled' ? 'active' : ''}" data-action="list-filter" data-filter="disabled">Hidden</button>
        </div>
        ${col !== 'testimonials' ? `
          <select class="cat-select" id="list-cat-select" data-cat-col="${esc(col)}">
            <option value="all">All categories</option>
            ${cats.map((c) => `<option value="${esc(c)}" ${state.catFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>` : ''}
      </div>
    </div>
    <div id="collection-cards-box">${collectionCardsHtml(col)}</div>
  `;
}

function collectionCardsHtml(col: string): string {
  const arr = ((state.content && state.content[col]) || []) as any[];
  const q = state.search.trim().toLowerCase();
  const indices: number[] = [];
  arr.forEach((item: any, idx: number) => {
    if (state.listFilter === 'enabled' && item.enabled === false) return;
    if (state.listFilter === 'disabled' && item.enabled !== false) return;
    if (state.catFilter !== 'all' && item.category !== state.catFilter) return;
    if (q) {
      const hay = JSON.stringify(item).toLowerCase();
      if (!hay.includes(q)) return;
    }
    indices.push(idx);
  });

  if (!indices.length) {
    return `<div class="empty-box"><h4>No items to show</h4><p>${arr.length ? 'Try clearing the search or filter above.' : 'Click the gold "Add" button at the top to create your first item.'}</p></div>`;
  }

  return `<div class="item-grid">${indices.map((idx) => {
    const item = arr[idx];
    const title = itemDisplayTitle(item);
    const img = col === 'faqs' ? '' : col === 'blogPosts' ? item.coverImage : col === 'packages' || col === 'destinations' || col === 'hotels' ? (col === 'destinations' ? (item.image || (item.gallery || [])[0]) : (item.image || (item.images || [])[0])) : item.image;
    const enabled = item.enabled !== false;
    const priceText = col === 'packages' ? `${formatINR(item.price)} <span class="muted-sm">/ ${esc(item.nights)}N ${esc(item.days)}D</span>` + (item.originalPrice ? ` <s class="old-price">${formatINR(item.originalPrice)}</s>` : '')
      : col === 'hotels' ? `${formatINR(item.pricePerNight)} <span class="muted-sm">/ night</span>`
      : col === 'vehicles' ? `${formatINR(item.pricePerDay)} <span class="muted-sm">/ day</span>` : '';
    const subText = col === 'destinations' ? (item.region || item.tagline || '')
      : col === 'hotels' ? (item.location || '')
      : col === 'vehicles' ? `${item.seats} seats · ${item.luggage} bags`
      : col === 'testimonials' ? [item.location, item.trip].filter(Boolean).join(' · ')
      : col === 'faqs' ? String(item.answer || '').slice(0, 115)
      : col === 'blogPosts' ? String(item.excerpt || '').slice(0, 110)
      : String(item.route || '').slice(0, 90);
    const metaLine = col === 'blogPosts' ? `<div class="muted-sm" style="margin-bottom:8px">${esc(item.readMinutes || 5)} min read · ${esc(item.publishedDate || '')}</div>` : '';

    return `<div class="item-card ${enabled ? '' : 'item-hidden'}">
      <div class="item-img" ${col === 'faqs' ? 'style="aspect-ratio:auto;height:70px;background:#0E3B2E;display:flex;align-items:center;justify-content:center"' : ''}>
        ${img ? `<img src="${esc(imgUrl(img))}" alt="" loading="lazy" onerror="this.style.opacity='0.25'"/>` : col === 'faqs' ? `<span style="color:#C99A3B;font-weight:700;font-size:20px;letter-spacing:0.06em">Q &amp; A</span>` : `<div class="img-placeholder">No photo</div>`}
        ${item.featured && col !== 'faqs' ? `<span class="feat-pill">★ Featured</span>` : ''}
        ${item.category && col !== 'faqs' ? `<span class="cat-pill">${esc(item.category)}</span>` : ''}
      </div>
      <div class="item-body">
        <h4 class="item-title">${esc(title)}</h4>
        <div class="item-sub">${esc(subText)}</div>
        ${priceText ? `<div class="item-price">${priceText}</div>` : ''}
        ${metaLine}
        <div class="item-toggles">
          <button type="button" class="mini-toggle ${enabled ? 'on' : 'off'}" data-action="quick-toggle" data-col="${esc(col)}" data-index="${idx}" data-field="enabled">
            ${enabled ? '● Visible on site' : '○ Hidden from site'}
          </button>
          ${col === 'packages' || col === 'destinations' || col === 'hotels' || col === 'testimonials' || col === 'blogPosts' ? `
            <button type="button" class="mini-toggle ${item.featured ? 'feat-on' : 'off'}" data-action="quick-toggle" data-col="${esc(col)}" data-index="${idx}" data-field="featured">
              ${item.featured ? '★ Featured' : '☆ Feature'}
            </button>` : ''}
        </div>
      </div>
      <div class="item-actions">
        <button type="button" class="btn btn-emerald btn-sm" data-action="edit-item" data-col="${esc(col)}" data-index="${idx}">${iconSvg('edit')} Edit</button>
        ${col === 'packages' && item.slug ? `<a class="btn btn-outline btn-sm" href="${esc(CONFIG.siteUrl)}/package/view/?slug=${encodeURIComponent(item.slug)}" target="_blank" rel="noopener">View ↗</a>` : ''}
        ${col === 'destinations' && item.slug ? `<a class="btn btn-outline btn-sm" href="${esc(CONFIG.siteUrl)}/destination/view/?slug=${encodeURIComponent(item.slug)}" target="_blank" rel="noopener">View ↗</a>` : ''}
        ${col === 'blogPosts' && item.slug ? `<a class="btn btn-outline btn-sm" href="${esc(CONFIG.siteUrl)}/blog/view/?slug=${encodeURIComponent(item.slug)}" target="_blank" rel="noopener">View ↗</a>` : ''}
        <button type="button" class="btn btn-danger-ghost btn-sm" title="Delete" data-action="delete-item" data-col="${esc(col)}" data-index="${idx}">${iconSvg('trash')}</button>
      </div>
    </div>`;
  }).join('')}</div>`;
}

/* ----------------------------- Settings & Security ----------------------------- */

function settingsStatusText(): string {
  if (state.saving) return 'Saving to your database…';
  if (state.settingsDirty) return 'You have unsaved changes — press Save Settings Live';
  if (state.settingsLastSavedAt) return `Saved! (${state.settingsLastSavedAt}) Live site updates in ~15s`;
  return 'Press Save Settings Live to publish your changes';
}

function settingsSaveButtonsHtml(extraClass: string): string {
  return `<div class="${extraClass}" data-settings-bar="1">
    <span data-settings-dirty-badge="1">${esc(settingsStatusText())}</span>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="submit" class="btn btn-gold btn-lg" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving…' : 'Save Settings Live'}</button>
    </div>
  </div>`;
}

function settingsViewHtml(): string {
  const sub = SETTINGS_SUBS.find((s) => s.id === state.settingsSub) || SETTINGS_SUBS[0];
  const errBanner = state.settingsSaveError
    ? `<div class="error-banner" style="margin-bottom:14px">${esc(state.settingsSaveError)}</div>`
    : '';
  return `
    <div class="settings-tabs">
      ${SETTINGS_SUBS.map((s) => `<button type="button" class="s-tab ${s.id === sub.id ? 'active' : ''}" data-action="settings-sub" data-sub="${esc(s.id)}">${esc(s.label)}</button>`).join('')}
    </div>
    <form data-form="settings" data-sub="${esc(sub.id)}">
      ${settingsSaveButtonsHtml('save-bar-sticky save-bar-top')}
      ${errBanner}
      ${settingsFormHtml(sub.id)}
      ${settingsSaveButtonsHtml('save-bar-sticky')}
    </form>
  `;
}

function securityHtml(): string {
  const sqlSnippet = `insert into public.skt_admins (user_id, email)\nselect id, email from auth.users where lower(email) = lower('TEAM_MEMBER_EMAIL_HERE')\non conflict (user_id) do nothing;`;
  return `
    <div class="grid-2" style="align-items:start">
      <div class="panel-card">
        <h3>Change My Password</h3>
        <p class="muted-sm" style="margin:6px 0 16px">You are signed in as <strong>${esc(state.user?.email || '')}</strong>. Set a new password below.</p>
        <form data-form="change-password">
          <div class="field">
            <label>New Password</label>
            <input type="password" name="newpw" required minlength="8" autocomplete="new-password" placeholder="At least 8 characters"/>
          </div>
          <div class="field">
            <label>Confirm New Password</label>
            <input type="password" name="confirmpw" required minlength="8" autocomplete="new-password" placeholder="Repeat new password"/>
          </div>
          <button type="submit" class="btn btn-emerald">Update Password</button>
        </form>
      </div>

      <div class="panel-card">
        <h3>Website Backup</h3>
        <p class="muted-sm" style="margin:6px 0 16px">Download a copy of all your packages, prices, photos and settings as a file. Keep backups on your phone or computer.</p>
        <div class="btn-row">
          <button type="button" class="btn btn-emerald" data-action="download-backup">⬇ Download Backup File</button>
          <button type="button" class="btn btn-outline" data-action="restore-backup">⬆ Restore from Backup</button>
        </div>
        <input type="file" id="restore-file-input" accept=".json,application/json" style="display:none"/>
      </div>
    </div>

    <div class="panel-card" style="margin-top:20px">
      <h3>Security &amp; Access Details</h3>
      <ul class="info-list">
        <li><strong>Real sign-in protection:</strong> Your admin dashboard uses Supabase Auth email &amp; password. Only accounts listed in your secure <code>skt_admins</code> table can edit the website or read guest enquiries.</li>
        <li><strong>Guest privacy:</strong> Phone numbers and trip details sent by travellers are protected by database security rules (RLS) — visitors on your public website cannot read them.</li>
        <li><strong>Photos:</strong> Uploaded photos go into your Supabase Storage bucket <code>skt-media</code> (public viewing links so your website can show photos, uploads restricted to logged-in admins only).</li>
      </ul>
      <details class="notes-box" style="margin-top:16px">
        <summary>How to give another trusted team member admin access (optional)</summary>
        <ol style="margin:10px 0 10px 20px;line-height:1.8;font-size:13px;color:#334155">
          <li>In Supabase, go to <strong>Authentication → Users → Add user → Create new user</strong>.</li>
          <li>Enter their email and a password, <strong>tick "Auto Confirm User"</strong>, and click Create user.</li>
          <li>Open <strong>SQL Editor</strong> in Supabase, paste the SQL below replacing <code>TEAM_MEMBER_EMAIL_HERE</code> with their email, and click <strong>Run</strong>.</li>
        </ol>
        <pre class="code-box" id="admin-add-sql">${esc(sqlSnippet)}</pre>
        <button type="button" class="btn btn-outline btn-sm" style="margin-top:8px" data-action="copy-sql">Copy SQL</button>
      </details>
    </div>
  `;
}

/* ------------------------------ Modal Helpers ------------------------------ */

function openModal(title: string, bodyHtml: string, footerHtml: string, wide = false) {
  const root = document.getElementById('modal-root') || (() => {
    const div = document.createElement('div');
    div.id = 'modal-root';
    document.body.appendChild(div);
    return div;
  })();
  root.innerHTML = `
    <div class="modal-backdrop" data-action="modal-backdrop">
      <div class="modal-panel ${wide ? 'modal-wide' : ''}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${esc(title)}</h3>
          <button type="button" class="modal-x" data-action="close-modal" aria-label="Close">×</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-foot">${footerHtml}</div>` : ''}
      </div>
    </div>`;
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  document.body.style.overflow = '';
  state.editing = null;
}

function confirmAction(title: string, message: string, confirmLabel: string, cb: () => void, danger = true) {
  state.confirmCb = cb;
  openModal(
    title,
    `<p style="color:#475569;line-height:1.65;font-size:14px;margin:0">${esc(message)}</p>`,
    `<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
     <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-emerald'}" data-action="run-confirm">${esc(confirmLabel)}</button>`,
    false
  );
}

function startAutoRefreshLoop() {
  if (autoRefreshTimer) clearInterval(autoRefreshTimer);
  autoRefreshTimer = setInterval(() => {
    if (!state.isAdmin || !state.autoRefresh || document.hidden || state.saving) return;
    if (state.tab === 'enquiries' || state.tab === 'overview') loadEnquiries(true);
  }, 20000);
}
