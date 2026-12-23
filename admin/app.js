/* ============================================================================
 * SKT Online Admin — Core: state, Supabase Auth/REST/Storage, helpers
 * Runs 100% in the browser on GitHub Pages. No demo password, real Supabase Auth.
 * Talks directly to Supabase via REST with RLS enforced in Postgres.
 * ============================================================================ */
const CONFIG = window.__SKT_CONFIG__ || {
    url: '', anonKey: '', basePath: '', siteUrl: '', logoUrl: ''
};
const SEED_DATA = window.__SKT_SEED__ || {};
const IS_CONFIGURED = Boolean(CONFIG.url && CONFIG.anonKey);
const SESSION_KEY = 'skt_admin_session_v1';
const TABS = [
    { id: 'overview', label: 'Overview', icon: 'grid', sub: 'Quick summary of your website and latest guest enquiries.' },
    { id: 'enquiries', label: 'Enquiries', icon: 'inbox', sub: 'Guest booking requests and contact messages — private to you.' },
    { id: 'packages', label: 'Packages', icon: 'suitcase', sub: 'Edit tour packages, prices, photos, itineraries and availability.' },
    { id: 'destinations', label: 'Destinations', icon: 'map', sub: 'Manage Kashmir destination guides, photos and highlights.' },
    { id: 'hotels', label: 'Hotels', icon: 'bed', sub: 'Manage sample hotel showcase categories and nightly tariffs.' },
    { id: 'vehicles', label: 'Vehicles', icon: 'car', sub: 'Manage transport options, seats, and per-day cab rates.' },
    { id: 'testimonials', label: 'Testimonials', icon: 'star', sub: 'Manage guest testimonials shown on your homepage.' },
    { id: 'faqs', label: 'FAQs', icon: 'help', sub: 'Add, edit or reorder frequently asked questions on your homepage.' },
    { id: 'blogPosts', label: 'Blog Posts', icon: 'file', sub: 'Write, edit and publish Kashmir travel articles and tips.' },
    { id: 'settings', label: 'Site Settings', icon: 'sliders', sub: 'Business name, logo, phone, WhatsApp, homepage banner, offers, colours and footer text.' },
    { id: 'security', label: 'Security & Backup', icon: 'shield', sub: 'Change your password, download backups and manage access.' }
];
const state = {
    tab: 'overview',
    settingsSub: 'brand',
    session: null,
    user: null,
    isAdmin: false,
    adminChecked: false,
    content: null,
    contentUpdatedAt: '',
    enquiries: [],
    enquiriesLoadedAt: 0,
    loadingEnquiries: false,
    loadingInitial: false,
    saving: false,
    settingsDirty: false,
    settingsSaveError: '',
    settingsLastSavedAt: '',
    booting: true,
    authMode: 'login',
    loginError: '',
    recoveryNotice: '',
    search: '',
    catFilter: 'all',
    listFilter: 'all',
    enquiryFilter: 'all',
    autoRefresh: true,
    mobileNavOpen: false,
    editing: null,
    lastLoginEmail: '',
    confirmCb: null,
    confirmMeta: { title: '', message: '', confirmLabel: 'Confirm', danger: true }
};
const toastItems = [];
let toastCounter = 1;
let autoRefreshTimer = null;
function esc(v) {
    return String(v === null || v === undefined ? '' : v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function formatINR(n) {
    const num = Number(n || 0);
    try {
        return '₹' + num.toLocaleString('en-IN');
    }
    catch {
        return '₹' + num;
    }
}
function slugify(text) {
    return String(text || '')
        .toLowerCase().trim()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100);
}
function nextId(list) {
    let max = 0;
    for (const item of list || []) {
        const n = Number(item && item.id);
        if (Number.isFinite(n) && n > max)
            max = n;
    }
    return max + 1;
}
function splitLines(text) {
    return String(text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}
function linesText(arr) {
    return Array.isArray(arr) ? arr.map((x) => String(x || '')).filter(Boolean).join('\n') : '';
}
function imgUrl(src) {
    const s = String(src || '').trim();
    if (!s)
        return '';
    if (/^https?:\/\//i.test(s) || s.startsWith('data:'))
        return s;
    if (s.startsWith('/'))
        return `${CONFIG.siteUrl || ''}${s}`;
    return s;
}
function timeAgo(iso) {
    if (!iso)
        return '';
    const d = new Date(iso);
    if (isNaN(d.getTime()))
        return '';
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function pushToast(text, kind = 'ok') {
    const id = toastCounter++;
    toastItems.push({ id, text, kind });
    renderToasts();
    setTimeout(() => {
        const idx = toastItems.findIndex((t) => t.id === id);
        if (idx >= 0) {
            toastItems.splice(idx, 1);
            renderToasts();
        }
    }, kind === 'err' ? 7000 : 4500);
}
function renderToasts() {
    let host = document.getElementById('toast-host');
    if (!host) {
        host = document.createElement('div');
        host.id = 'toast-host';
        document.body.appendChild(host);
    }
    host.innerHTML = toastItems.map((t) => `<div class="toast toast-${t.kind}"><span>${t.kind === 'ok' ? '✓' : t.kind === 'err' ? '!' : 'i'}</span><p>${esc(t.text)}</p></div>`).join('');
}
function iconSvg(name) {
    const paths = {
        grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
        suitcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
        map: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>',
        bed: '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
        car: '<path d="M5 17h14v-5l-2-5H7L5 12v5z"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="16.5" cy="17.5" r="2"/>',
        sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
        plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
        edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
        trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
        eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
        whatsapp: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
        phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
        upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
        refresh: '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
        star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
        help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
        file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>'
    };
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.grid}</svg>`;
}
function logoSvg(size = 40) {
    const raw = ((state.content && state.content.settings && state.content.settings.logoUrl) || '/images/logo-talib-main.png').trim();
    let url = '';
    if (raw.startsWith('data:') || /^https?:\/\//i.test(raw)) {
        url = raw;
    }
    else {
        const base = (CONFIG.basePath || '').replace(/\/+$/, '');
        const cleanPath = base && raw.startsWith(base + '/') ? raw.slice(base.length) : raw;
        url = `${CONFIG.siteUrl || base}${cleanPath.startsWith('/') ? cleanPath : '/' + cleanPath}`;
    }
    return `<img src="${esc(url)}" alt="Logo" style="width:${size}px;height:${size}px;border-radius:12px;object-fit:contain"/>`;
}
/* ---------------------------- Session helpers ---------------------------- */
function persistSession(s) {
    state.session = s;
    try {
        if (s)
            localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        else
            localStorage.removeItem(SESSION_KEY);
    }
    catch { /* ignore storage quota */ }
}
function loadSavedSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw)
            return null;
        const s = JSON.parse(raw);
        if (!s || !s.access_token || !s.refresh_token)
            return null;
        return s;
    }
    catch {
        return null;
    }
}
function headersPublic(extra = {}) {
    const h = { apikey: CONFIG.anonKey, ...extra };
    if (CONFIG.anonKey.startsWith('eyJ'))
        h.Authorization = `Bearer ${CONFIG.anonKey}`;
    return h;
}
async function refreshSession() {
    if (!state.session || !state.session.refresh_token)
        return false;
    try {
        const res = await fetch(`${CONFIG.url}/auth/v1/token?grant_type=refresh_token`, {
            method: 'POST',
            headers: headersPublic({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({ refresh_token: state.session.refresh_token })
        });
        if (!res.ok)
            return false;
        const data = await res.json();
        const s = {
            access_token: data.access_token,
            refresh_token: data.refresh_token || state.session.refresh_token,
            expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
            user: data.user || state.session.user
        };
        persistSession(s);
        state.user = s.user;
        return true;
    }
    catch {
        return false;
    }
}
async function getToken(forceRefresh = false) {
    if (!state.session)
        return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (forceRefresh || nowSec >= (state.session.expires_at || 0) - 60) {
        const ok = await refreshSession();
        if (!ok) {
            await logout(false);
            return null;
        }
    }
    return state.session ? state.session.access_token : null;
}
async function authHeaders(extra = {}, forceRefresh = false) {
    const token = await getToken(forceRefresh);
    const h = { apikey: CONFIG.anonKey, ...extra };
    if (token)
        h.Authorization = `Bearer ${token}`;
    else if (CONFIG.anonKey.startsWith('eyJ'))
        h.Authorization = `Bearer ${CONFIG.anonKey}`;
    return h;
}
async function sbRest(pathAndQuery, init = {}, retry = true) {
    const headers = await authHeaders({ 'Content-Type': 'application/json', ...(init.headers || {}) });
    const res = await fetch(`${CONFIG.url}/rest/v1/${pathAndQuery}`, { ...init, headers, cache: 'no-store' });
    if (res.status === 401 && retry) {
        const ok = await refreshSession();
        if (ok)
            return sbRest(pathAndQuery, init, false);
    }
    return res;
}
async function apiErrorText(res, fallback) {
    try {
        const j = await res.json();
        if (j && (j.error_description || j.msg || j.message))
            return String(j.error_description || j.msg || j.message);
        if (j && j.error && typeof j.error === 'string')
            return j.error;
    }
    catch { /* non-json */ }
    if (res.status === 401 || res.status === 403)
        return 'You do not have permission for that action (or your session expired). Please sign in again.';
    return fallback || `Request failed (HTTP ${res.status})`;
}
async function checkAdminMembership() {
    if (!state.session || !state.session.user || !state.user)
        return false;
    const uid = state.session.user.id || state.user.id;
    try {
        const res = await sbRest(`skt_admins?user_id=eq.${encodeURIComponent(uid)}&select=user_id&limit=1`);
        if (!res.ok)
            return false;
        const rows = await res.json();
        return Array.isArray(rows) && rows.length > 0;
    }
    catch {
        return false;
    }
}
async function loginWithPassword(email, password) {
    const res = await fetch(`${CONFIG.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: headersPublic({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ email: email.trim(), password })
    });
    if (!res.ok) {
        let msg = 'Incorrect email or password. Please try again.';
        try {
            const j = await res.json();
            if (j && (j.error_description || j.msg))
                msg = String(j.error_description || j.msg);
        }
        catch { /* default */ }
        throw new Error(msg);
    }
    const data = await res.json();
    const s = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
        user: data.user
    };
    persistSession(s);
    state.user = data.user;
    state.isAdmin = await checkAdminMembership();
    if (!state.isAdmin) {
        await logout(false);
        throw new Error('This login is not on the admin list. Please sign in with the owner admin account created in Supabase.');
    }
}
async function logout(shouldRender = true) {
    const token = state.session ? state.session.access_token : null;
    if (token) {
        try {
            await fetch(`${CONFIG.url}/auth/v1/logout`, {
                method: 'POST',
                headers: { apikey: CONFIG.anonKey, Authorization: `Bearer ${token}` }
            });
        }
        catch { /* best effort */ }
    }
    persistSession(null);
    state.user = null;
    state.isAdmin = false;
    state.content = null;
    state.enquiries = [];
    if (shouldRender)
        render();
}
async function changePassword(newPassword) {
    const headers = await authHeaders({ 'Content-Type': 'application/json' });
    const res = await fetch(`${CONFIG.url}/auth/v1/user`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ password: newPassword })
    });
    if (!res.ok)
        throw new Error(await apiErrorText(res, 'Could not change password.'));
}
/* ---------------------------- Content & Enquiries ---------------------------- */
function normalizeContent(raw) {
    const def = SEED_DATA || {};
    const base = raw && typeof raw === 'object' ? raw : {};
    return {
        settings: { ...(def.settings || {}), ...(base.settings && typeof base.settings === 'object' ? base.settings : {}) },
        packages: Array.isArray(base.packages) ? base.packages : [],
        destinations: Array.isArray(base.destinations) ? base.destinations : [],
        hotels: Array.isArray(base.hotels) ? base.hotels : [],
        vehicles: Array.isArray(base.vehicles) ? base.vehicles : [],
        testimonials: Array.isArray(base.testimonials) ? base.testimonials : (Array.isArray(def.testimonials) ? def.testimonials : []),
        faqs: Array.isArray(base.faqs) ? base.faqs : (Array.isArray(def.faqs) ? def.faqs : []),
        blogPosts: Array.isArray(base.blogPosts) ? base.blogPosts : (Array.isArray(def.blogPosts) ? def.blogPosts : [])
    };
}
async function fetchAndInitContent() {
    const res = await sbRest('skt_content?id=eq.1&select=data,updated_at');
    if (!res.ok)
        throw new Error(await apiErrorText(res, 'Could not read website content from Supabase. Did you run the setup SQL?'));
    const rows = await res.json();
    if (Array.isArray(rows) && rows[0] && rows[0].data && Object.keys(rows[0].data).length) {
        state.content = normalizeContent(rows[0].data);
        state.contentUpdatedAt = rows[0].updated_at || '';
        return;
    }
    // First login: create row id=1 pre-seeded with all real site content (16 packages, 16 destinations, etc.)
    const initial = normalizeContent(SEED_DATA);
    const nowIso = new Date().toISOString();
    const ins = await sbRest('skt_content?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([{ id: 1, data: initial, updated_at: nowIso }])
    });
    if (!ins.ok)
        throw new Error(await apiErrorText(ins, 'Could not initialize website content. Please check SQL setup.'));
    state.content = initial;
    state.contentUpdatedAt = nowIso;
}
async function persistContent(message) {
    if (state.saving || !state.content)
        return false;
    state.saving = true;
    updateSavePill();
    try {
        const nowIso = new Date().toISOString();
        const clean = normalizeContent(JSON.parse(JSON.stringify(state.content)));
        state.content = clean;
        const res = await sbRest('skt_content?on_conflict=id', {
            method: 'POST',
            headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
            body: JSON.stringify([{ id: 1, data: clean, updated_at: nowIso }])
        });
        if (!res.ok)
            throw new Error(await apiErrorText(res, 'Saving failed — your changes were not published.'));
        state.contentUpdatedAt = nowIso;
        pushToast(message || 'Saved! Your live website updates within ~15 seconds.', 'ok');
        return true;
    }
    catch (e) {
        pushToast(e && e.message ? e.message : 'Could not save changes. Please check your internet and try again.', 'err');
        return false;
    }
    finally {
        state.saving = false;
        updateSavePill();
    }
}
function updateSavePill() {
    const el = document.getElementById('save-pill');
    if (!el)
        return;
    if (state.saving) {
        el.className = 'status-pill status-saving';
        el.innerHTML = '<span class="spin"></span> Saving to website…';
    }
    else if (state.contentUpdatedAt) {
        el.className = 'status-pill status-ok';
        el.textContent = '✓ Saved live · ' + timeAgo(state.contentUpdatedAt).split(', ').slice(1).join(' ');
    }
    else {
        el.className = 'status-pill status-ok';
        el.textContent = '✓ Live Sync On';
    }
}
async function loadEnquiries(silent = false) {
    if (state.loadingEnquiries)
        return;
    state.loadingEnquiries = true;
    if (!silent && state.tab === 'enquiries')
        renderMainOnly();
    try {
        const res = await sbRest('skt_enquiries?select=*&order=created_at.desc&limit=500');
        if (!res.ok)
            throw new Error(await apiErrorText(res, 'Could not load enquiries.'));
        state.enquiries = await res.json();
        state.enquiriesLoadedAt = Date.now();
        const badge = document.getElementById('nav-enquiry-badge');
        if (badge) {
            const n = state.enquiries.filter((e) => e.status === 'new').length;
            badge.textContent = String(n);
            badge.style.display = n > 0 ? 'inline-flex' : 'none';
        }
        if (state.tab === 'enquiries' || state.tab === 'overview')
            renderMainOnly();
    }
    catch (e) {
        if (!silent)
            pushToast(e.message || 'Could not load enquiries.', 'err');
    }
    finally {
        state.loadingEnquiries = false;
    }
}
async function updateEnquiryStatus(id, status) {
    const prev = state.enquiries.find((e) => e.id === id);
    const oldStatus = prev ? prev.status : '';
    if (prev)
        prev.status = status;
    const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
    });
    if (!res.ok) {
        if (prev)
            prev.status = oldStatus;
        pushToast(await apiErrorText(res, 'Could not update status.'), 'err');
    }
    else {
        pushToast(`Enquiry marked as ${status}.`, 'ok');
        loadEnquiries(true);
    }
}
/* ---------------------------- Image Upload (Supabase Storage) ---------------------------- */
async function compressForUpload(file) {
    const origMime = (file.type || '').toLowerCase();
    const lower = (file.name || '').toLowerCase();
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    const rawFallback = () => {
        const mime = allowed.indexOf(origMime) >= 0 ? origMime : (lower.endsWith('.png') ? 'image/png' : lower.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
        const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : mime === 'image/gif' ? 'gif' : 'jpg';
        return { blob: file, mime, ext };
    };
    if (origMime === 'image/gif' || lower.endsWith('.gif')) {
        if (file.size > 5 * 1024 * 1024)
            throw new Error(`"${file.name}" is larger than 5 MB.`);
        return rawFallback();
    }
    try {
        const url = URL.createObjectURL(file);
        try {
            const img = await new Promise((resolve, reject) => {
                const el = new Image();
                el.onload = () => resolve(el);
                el.onerror = () => reject(new Error('decode-failed'));
                el.src = url;
            });
            const maxDim = 1800;
            const nw = img.naturalWidth || 1200;
            const nh = img.naturalHeight || 800;
            if (!img.naturalWidth)
                return rawFallback();
            const scale = Math.min(1, maxDim / Math.max(nw, nh));
            const w = Math.max(1, Math.round(nw * scale));
            const h = Math.max(1, Math.round(nh * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (!ctx)
                return rawFallback();
            ctx.drawImage(img, 0, 0, w, h);
            const testUrl = canvas.toDataURL('image/webp', 0.82);
            const supportsWebp = testUrl.indexOf('data:image/webp') === 0;
            const mime = supportsWebp ? 'image/webp' : 'image/jpeg';
            const ext = supportsWebp ? 'webp' : 'jpg';
            const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.82));
            if (blob && blob.size > 0 && blob.size < 5 * 1024 * 1024)
                return { blob, mime, ext };
            return rawFallback();
        }
        finally {
            URL.revokeObjectURL(url);
        }
    }
    catch {
        // Environment/browser cannot decode image on canvas (or iPhone HEIC) — upload original safely if valid image type
        const out = rawFallback();
        if (!file.type && /\.(jpe?g|png|webp)$/i.test(lower)) {
            return { ...out };
        }
        if (allowed.indexOf(origMime) < 0) {
            throw new Error(`Please upload a JPG, PNG or WebP photo (file: "${file.name}").`);
        }
        if (out.blob.size > 5 * 1024 * 1024)
            throw new Error(`"${file.name}" is larger than 5 MB.`);
        return out;
    }
}
async function uploadImage(file) {
    const compressed = await compressForUpload(file);
    const rand = Math.random().toString(36).slice(2, 10);
    const path = `${Date.now()}-${rand}.${compressed.ext}`;
    let res = await fetch(`${CONFIG.url}/storage/v1/object/skt-media/${encodeURIComponent(path)}`, {
        method: 'POST',
        headers: await authHeaders({
            'Content-Type': compressed.mime,
            'cache-control': '31536000'
        }),
        body: compressed.blob
    });
    if (res.status === 401) {
        const ok = await refreshSession();
        if (ok) {
            res = await fetch(`${CONFIG.url}/storage/v1/object/skt-media/${encodeURIComponent(path)}`, {
                method: 'POST',
                headers: await authHeaders({ 'Content-Type': compressed.mime, 'cache-control': '31536000' }),
                body: compressed.blob
            });
        }
    }
    if (!res.ok) {
        throw new Error(await apiErrorText(res, `Upload of "${file.name}" failed. Max size is 5 MB (JPG, PNG, WebP).`));
    }
    return `${CONFIG.url}/storage/v1/object/public/skt-media/${encodeURIComponent(path)}`;
}
async function uploadFilesList(files, onDone, statusEl) {
    const arr = Array.prototype.slice.call(files);
    if (!arr.length)
        return;
    const uploaded = [];
    try {
        for (let i = 0; i < arr.length; i++) {
            if (statusEl)
                statusEl.textContent = `Uploading photo ${i + 1} of ${arr.length}…`;
            const u = await uploadImage(arr[i]);
            uploaded.push(u);
        }
        onDone(uploaded);
        pushToast(`${uploaded.length} photo${uploaded.length === 1 ? '' : 's'} uploaded! Remember to click Save.`, 'ok');
    }
    catch (e) {
        pushToast(e.message || 'Photo upload failed.', 'err');
        if (uploaded.length)
            onDone(uploaded);
    }
    finally {
        if (statusEl)
            statusEl.textContent = '';
    }
}
/* ============================================================================
 * SKT Online Admin — Forms & Modal Editors (Packages, Destinations, Hotels, Vehicles, Settings)
 * ============================================================================ */
const PKG_CATEGORIES = [
    'Kashmir family packages', 'Honeymoon packages', 'Luxury Kashmir tours', 'Budget-friendly tours',
    'Adventure tours', 'Group tours', 'Customized tours', 'Weekend packages'
];
function makeNewItem(col) {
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
function itemDisplayTitle(item) {
    return (item && (item.name || item.title || item.question)) || 'Item';
}
function fieldHtml(label, name, value, opts = {}) {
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
function toggleHtml(label, name, checked, help = '') {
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
const GALLERY_FIELD_LABEL = {
    images: { title: 'Package / Hotel Photos', help: 'Upload photos from your phone/computer or paste image links. The first photo (marked ★ Main) is the cover photo.' },
    gallery: { title: 'Destination Photos', help: 'Add beautiful photos of this place. The first photo (marked ★ Main) is the main cover photo on cards and banners.' }
};
function galleryHtml(field) {
    const images = (state.editing && state.editing.imgs && state.editing.imgs[field]) || [];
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
function singleImageHtml(label, inputName, currentUrl, idSuffix, help = '', ph = 'https://... or /images/...') {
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
function openEditor(col, index) {
    const arr = (state.content && state.content[col]) || [];
    const isNew = index < 0;
    const raw = isNew ? makeNewItem(col) : arr[index];
    if (!raw)
        return;
    const item = JSON.parse(JSON.stringify(raw));
    const imgs = {};
    if (col === 'packages') {
        item.images = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
        item.itinerary = Array.isArray(item.itinerary) && item.itinerary.length ? item.itinerary : [{ day: 1, title: '', description: '', meals: '', stay: '' }];
        imgs.images = item.images.slice();
    }
    else if (col === 'destinations') {
        item.gallery = Array.isArray(item.gallery) ? item.gallery : [];
        imgs.gallery = item.gallery.length ? item.gallery.slice() : (item.image ? [item.image] : []);
    }
    else if (col === 'hotels') {
        item.images = Array.isArray(item.images) && item.images.length ? item.images : (item.image ? [item.image] : []);
        item.roomCategories = Array.isArray(item.roomCategories) ? item.roomCategories : [];
        imgs.images = item.images.slice();
    }
    else if (col === 'blogPosts') {
        item.sections = Array.isArray(item.sections) ? item.sections.map((s) => ({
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
    const titles = { packages: 'Package', destinations: 'Destination', hotels: 'Hotel', vehicles: 'Vehicle', testimonials: 'Testimonial', faqs: 'FAQ', blogPosts: 'Blog Article' };
    const body = editorBodyHtml(col, item, imgs);
    openModal(`${isNew ? 'Add New' : 'Edit'} ${titles[col] || 'Item'}`, `<form id="item-editor-form" data-form="item-editor" novalidate>${body}</form>`, `<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
     <button type="submit" form="item-editor-form" class="btn btn-gold btn-lg">${isNew ? 'Add & Publish Live' : 'Save Changes'}</button>`, true);
}
function editorBodyHtml(col, item, imgs) {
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
        const cats = Array.from(new Set((state.content.blogPosts || []).map((x) => String(x.category || '')).concat(['Itineraries & Planning', 'Season & Weather', 'Food & Culture', 'Travel Stories', 'Offbeat Kashmir']).filter(Boolean)));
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
function itineraryRowsHtml(rows) {
    const list = rows && rows.length ? rows : [{ day: 1, title: '', description: '', meals: '', stay: '' }];
    return list.map((r, i) => `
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
function roomCatRowsHtml(rows) {
    const list = rows && rows.length ? rows : [{ name: 'Standard Room', price: 0, occupancy: '2 Adults' }];
    return list.map((r, i) => `
    <div class="room-row" data-room-row="1">
      <input type="text" name="room_name" value="${esc(r.name)}" placeholder="Room name (e.g. Deluxe Room)"/>
      <input type="number" name="room_price" value="${esc(r.price)}" placeholder="Price per night (₹)" min="0"/>
      <input type="text" name="room_occ" value="${esc(r.occupancy)}" placeholder="e.g. 2 Adults"/>
      <button type="button" class="btn-mini danger" data-action="remove-room" data-index="${i}">×</button>
    </div>
  `).join('');
}
function readItineraryFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-it-row]'));
    return rows.map((row, i) => ({
        day: i + 1,
        title: String(row.querySelector('[name="it_title"]')?.value || '').trim(),
        stay: String(row.querySelector('[name="it_stay"]')?.value || '').trim(),
        meals: String(row.querySelector('[name="it_meals"]')?.value || '').trim(),
        description: String(row.querySelector('[name="it_desc"]')?.value || '').trim()
    })).filter((r) => r.title || r.description);
}
function blogSectionsRowsHtml(rows) {
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length)
        return '<p class="muted-sm" style="padding:6px 0 12px">No sections added yet — click "+ Add Section" above to write the body of your article.</p>';
    return list.map((r, i) => {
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
function blogFaqsRowsHtml(rows) {
    const list = Array.isArray(rows) ? rows : [];
    if (!list.length)
        return '<p class="muted-sm" style="padding:4px 0">Optional — no extra Q&amp;A added yet.</p>';
    return list.map((f, i) => `
    <div class="it-day-card" data-blog-faq="1">
      <div class="it-day-head">
        <span class="it-day-num">Question ${i + 1}</span>
        <button type="button" class="btn-mini danger" data-action="remove-blog-faq" data-index="${i}">Remove</button>
      </div>
      <input type="text" name="bf_q" value="${esc(f.q)}" placeholder="Question"/>
      <textarea name="bf_a" rows="2" placeholder="Short answer">${esc(f.a)}</textarea>
    </div>`).join('');
}
function readBlogSectionsRawFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-blog-sec]'));
    return rows.map((row) => ({
        heading: String(row.querySelector('[name="sec_heading"]')?.value || ''),
        paragraphsText: String(row.querySelector('[name="sec_paragraphs"]')?.value || ''),
        image: String(row.querySelector('input[name^="sec_img_"]')?.value || '')
    }));
}
function readBlogFaqsRawFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-blog-faq]'));
    return rows.map((row) => ({
        q: String(row.querySelector('[name="bf_q"]')?.value || ''),
        a: String(row.querySelector('[name="bf_a"]')?.value || '')
    }));
}
function paragraphsFromText(text) {
    return String(text || '').split(/\r?\n\s*\r?\n/).map((s) => s.replace(/\s*\r?\n\s*/g, ' ').trim()).filter(Boolean);
}
function readRoomsFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-room-row]'));
    return rows.map((row) => ({
        name: String(row.querySelector('[name="room_name"]')?.value || '').trim(),
        price: Number(row.querySelector('[name="room_price"]')?.value || 0),
        occupancy: String(row.querySelector('[name="room_occ"]')?.value || '').trim() || '2 Adults'
    })).filter((r) => r.name);
}
function refreshEditorGalleryDom(field) {
    if (!state.editing)
        return;
    const box = document.getElementById('gallery-box-' + field);
    if (box)
        box.innerHTML = galleryHtml(field);
}
async function readEditorForm(form) {
    if (!state.editing)
        return;
    const { col, index, item, isNew } = state.editing;
    const fd = new FormData(form);
    const str = (k) => String(fd.get(k) || '').trim();
    const num = (k, fallback = 0) => {
        const v = fd.get(k);
        if (v === null || String(v).trim() === '')
            return fallback;
        const n = Number(v);
        return Number.isFinite(n) ? n : fallback;
    };
    const checked = (k) => fd.get(k) === 'on';
    if (!str('name') && col !== 'hotels' && col !== 'faqs' && col !== 'blogPosts') {
        pushToast('Please enter a name before saving.', 'err');
        return;
    }
    let updated = { ...item };
    if (col === 'packages') {
        const imgs = (state.editing.imgs && state.editing.imgs.images) || [];
        const nights = Math.max(1, num('nights', item.nights || 1));
        let days = Math.max(1, num('days', item.days || nights + 1));
        if (!days)
            days = nights + 1;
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
    }
    else if (col === 'destinations') {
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
    }
    else if (col === 'hotels') {
        const cleanName = String(fd.get('nameClean') || '').trim();
        if (!cleanName) {
            pushToast('Please enter a hotel name.', 'err');
            return;
        }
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
    }
    else if (col === 'vehicles') {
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
    }
    else if (col === 'testimonials') {
        if (!str('review')) {
            pushToast('Please enter the guest review text.', 'err');
            return;
        }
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
    }
    else if (col === 'faqs') {
        if (!str('question') || !str('answer')) {
            pushToast('Please enter both a question and an answer.', 'err');
            return;
        }
        updated = {
            id: item.id,
            question: str('question'),
            answer: str('answer'),
            category: str('category') || 'General',
            enabled: checked('enabled'),
            sortOrder: num('sortOrder', index + 1)
        };
    }
    else if (col === 'blogPosts') {
        const title = str('title');
        if (!title) {
            pushToast('Please enter an article title.', 'err');
            return;
        }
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
        while (arr.some((x, i) => i !== index && x && x.slug === candidateSlug)) {
            candidateSlug = `${baseSlug}-${n++}`;
        }
        updated.slug = candidateSlug;
    }
    if (isNew) {
        updated.id = nextId(arr);
        arr.unshift(updated);
    }
    else {
        updated.id = Number(updated.id ?? item.id) || nextId(arr);
        arr[index] = updated;
    }
    const titleLabel = itemDisplayTitle(updated);
    const ok = await persistContent(isNew ? `${titleLabel} added! Live website updates in ~15 seconds.` : `${titleLabel} updated! Live website updates in ~15 seconds.`);
    if (ok) {
        state.editing = null;
        closeModal();
        renderMainOnly();
    }
    else {
        // Revert local array change so UI matches Supabase truth until save succeeds
        if (isNew)
            arr.shift();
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
let currentHeroSlidesDraft = null;
function heroSlidesRowsHtml(rows) {
    return rows.map((r, i) => {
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
function readHeroSlidesFromDom(scope) {
    const root = scope || document;
    const rows = Array.prototype.slice.call(root.querySelectorAll('[data-hero-row]'));
    const prevSlides = state.content && Array.isArray(state.content.settings.heroSlides) ? state.content.settings.heroSlides : [];
    return rows.map((row, i) => {
        const val = (sel) => String(row.querySelector(sel)?.value || '').trim();
        return {
            id: String((prevSlides[i] || {}).id || `slide-${Date.now()}-${i}`),
            image: val('input[name^="hero_image_"]'),
            location: val('input[name^="hero_location_"]'),
            caption: val('input[name^="hero_caption_"]')
        };
    });
}
function settingsFormHtml(sub) {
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
        const polFields = (fieldHtml('Privacy Policy Content (use ## for headings)', 'privacyPolicy', s.privacyPolicy || '', { type: 'textarea' }) +
            fieldHtml('Terms & Conditions Content', 'termsContent', s.termsContent || '', { type: 'textarea' })).replace(/rows="3"/g, 'rows="10"');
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
function colorInputHtml(label, name, val) {
    return `<div class="color-field">
    <label>${esc(label)}</label>
    <div class="color-row">
      <input type="color" class="color-swatch" value="${esc(/^#[0-9a-fA-F]{6}$/.test(val) ? val : '#0E3B2E')}" aria-label="${esc(label)} colour picker"/>
      <input type="text" name="${esc(name)}" value="${esc(val)}"/>
    </div>
  </div>`;
}
function applySettingsFormToState(sub, form) {
    if (!state.content)
        return;
    if (!state.content.settings)
        state.content.settings = {};
    const fd = new FormData(form);
    const str = (k) => String(fd.get(k) || '').trim();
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
    }
    else if (sub === 'contact') {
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
    }
    else if (sub === 'hero') {
        next.heroKicker = str('heroKicker');
        next.homepageHeading = str('homepageHeading');
        next.homepageDescription = str('homepageDescription');
        next.heroSlides = readHeroSlidesFromDom(form).filter((s) => s.image);
        next.introHeading = str('introHeading');
        next.introText = str('introText');
    }
    else if (sub === 'offers') {
        next.offerBadge = str('offerBadge');
        next.offerTitle = str('offerTitle');
        next.offerText = str('offerText');
        next.offerNote = str('offerNote');
        next.offerImage = str('offerImage');
        next.statsTravellers = str('statsTravellers');
        next.statsRating = str('statsRating');
        next.statsExperience = str('statsExperience');
        next.statsSupport = str('statsSupport');
    }
    else if (sub === 'pages') {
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
    }
    else if (sub === 'footer') {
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
async function saveSettingsForm(sub, form) {
    if (state.saving)
        return false;
    applySettingsFormToState(sub, form);
    const ok = await persistContent('Settings saved! Your live website updates automatically in ~15 seconds.');
    if (ok) {
        state.settingsDirty = false;
        state.settingsSaveError = '';
        try {
            state.settingsLastSavedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }
        catch {
            state.settingsLastSavedAt = '';
        }
    }
    else {
        state.settingsSaveError = 'Saving failed — your changes were NOT saved to the database. Please check your internet connection and press Save Settings Live again.';
    }
    return ok;
}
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
    }
    else if (state.authMode === 'forgot') {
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
    }
    else {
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
    if (!root || !state.isAdmin)
        return;
    // Active nav highlight without rebuilding sidebar (keeps badge & scroll stable)
    document.querySelectorAll('.nav-item').forEach((el) => {
        el.classList.toggle('active', el.getAttribute('data-tab') === state.tab);
    });
    if (state.tab === 'overview')
        root.innerHTML = overviewHtml();
    else if (state.tab === 'enquiries')
        root.innerHTML = enquiriesViewHtml();
    else if (COL_META[state.tab]) {
        root.innerHTML = collectionViewHtml(state.tab);
    }
    else if (state.tab === 'settings') {
        root.innerHTML = settingsViewHtml();
        currentHeroSlidesDraft = null;
    }
    else if (state.tab === 'security') {
        root.innerHTML = securityHtml();
    }
    renderToasts();
}
/* -------------------------------- Overview -------------------------------- */
function overviewHtml() {
    const c = state.content || { packages: [], destinations: [], hotels: [], vehicles: [] };
    const stats = [
        { label: 'Packages Live', val: (c.packages || []).filter((p) => p.enabled !== false).length, sub: `${(c.packages || []).length} total packages`, tab: 'packages', color: 'emerald' },
        { label: 'Destinations Live', val: (c.destinations || []).filter((d) => d.enabled !== false).length, sub: `${(c.destinations || []).length} total destinations`, tab: 'destinations', color: 'gold' },
        { label: 'Hotel Listings', val: (c.hotels || []).filter((h) => h.enabled !== false).length, sub: `${(c.hotels || []).length} in hotel showcase`, tab: 'hotels', color: 'blue' },
        { label: 'Vehicles Active', val: (c.vehicles || []).filter((v) => v.enabled !== false).length, sub: `${(c.vehicles || []).length} transport options`, tab: 'vehicles', color: 'purple' },
        { label: 'Testimonials Live', val: (c.testimonials || []).filter((t) => t.enabled !== false).length, sub: `${(c.testimonials || []).length} on file`, tab: 'testimonials', color: 'gold' },
        { label: 'FAQs Live', val: (c.faqs || []).filter((f) => f.enabled !== false).length, sub: `${(c.faqs || []).length} questions saved`, tab: 'faqs', color: 'emerald' },
        { label: 'Articles Published', val: (c.blogPosts || []).filter((b) => b.enabled !== false).length, sub: `${(c.blogPosts || []).length} posts in editor`, tab: 'blogPosts', color: 'blue' },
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
function enqRowCompactHtml(e) {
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
function statusLabel(st) {
    const map = { new: 'New', contacted: 'Contacted', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', booked: 'Confirmed', closed: 'Completed' };
    return map[st] || 'New';
}
function statusOptionsHtml(current) {
    const cur = current || 'new';
    const list = ENQUIRY_STATUSES.indexOf(cur) >= 0 ? ENQUIRY_STATUSES : ENQUIRY_STATUSES.concat([cur]);
    return list.map((s) => `<option value="${s}" ${cur === s ? 'selected' : ''}>${statusLabel(s)}</option>`).join('');
}
function enquiryWaLink(e) {
    let digits = String(e.phone || '').replace(/\D/g, '');
    if (digits.length === 10)
        digits = '91' + digits;
    else if (digits.length === 11 && digits.startsWith('0'))
        digits = '91' + digits.slice(1);
    const msg = `Assalam-o-Alaikum ${e.name || ''} Sahab! Replying to your Kashmir trip enquiry with Talib Tours and Travels. `.trim();
    return `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`;
}
function enquiriesViewHtml() {
    const filters = [
        { id: 'all', label: 'All' },
        { id: 'new', label: 'New' },
        { id: 'contacted', label: 'Contacted' },
        { id: 'confirmed', label: 'Confirmed' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' }
    ];
    const countFor = (f) => f === 'all' ? state.enquiries.length : state.enquiries.filter((e) => e.status === f).length;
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
function enquiryCardsHtml() {
    const q = state.search.trim().toLowerCase();
    const filtered = state.enquiries.filter((e) => {
        if (state.enquiryFilter !== 'all' && (e.status || 'new') !== state.enquiryFilter)
            return false;
        if (!q)
            return true;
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
const COL_META = {
    packages: { noun: 'Package', plural: 'Packages', btn: 'Add New Package' },
    destinations: { noun: 'Destination', plural: 'Destinations', btn: 'Add New Destination' },
    hotels: { noun: 'Hotel', plural: 'Hotels', btn: 'Add New Hotel' },
    vehicles: { noun: 'Vehicle', plural: 'Vehicles', btn: 'Add New Vehicle' },
    testimonials: { noun: 'Testimonial', plural: 'Testimonials', btn: 'Add New Testimonial' },
    faqs: { noun: 'FAQ', plural: 'FAQs', btn: 'Add New FAQ' },
    blogPosts: { noun: 'Blog Post', plural: 'Blog Posts', btn: 'Write New Post' }
};
function collectionViewHtml(col) {
    const meta = COL_META[col];
    const arr = (state.content && state.content[col]) || [];
    const cats = Array.from(new Set(arr.map((x) => String(x.category || '')).filter(Boolean)));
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
function collectionCardsHtml(col) {
    const arr = ((state.content && state.content[col]) || []);
    const q = state.search.trim().toLowerCase();
    const indices = [];
    arr.forEach((item, idx) => {
        if (state.listFilter === 'enabled' && item.enabled === false)
            return;
        if (state.listFilter === 'disabled' && item.enabled !== false)
            return;
        if (state.catFilter !== 'all' && item.category !== state.catFilter)
            return;
        if (q) {
            const hay = JSON.stringify(item).toLowerCase();
            if (!hay.includes(q))
                return;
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
function settingsStatusText() {
    if (state.saving)
        return 'Saving to your database…';
    if (state.settingsDirty)
        return 'You have unsaved changes — press Save Settings Live';
    if (state.settingsLastSavedAt)
        return `Saved! (${state.settingsLastSavedAt}) Live site updates in ~15s`;
    return 'Press Save Settings Live to publish your changes';
}
function settingsSaveButtonsHtml(extraClass) {
    return `<div class="${extraClass}" data-settings-bar="1">
    <span data-settings-dirty-badge="1">${esc(settingsStatusText())}</span>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="submit" class="btn btn-gold btn-lg" ${state.saving ? 'disabled' : ''}>${state.saving ? 'Saving…' : 'Save Settings Live'}</button>
    </div>
  </div>`;
}
function settingsViewHtml() {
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
function securityHtml() {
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
function openModal(title, bodyHtml, footerHtml, wide = false) {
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
    if (root)
        root.innerHTML = '';
    document.body.style.overflow = '';
    state.editing = null;
}
function confirmAction(title, message, confirmLabel, cb, danger = true) {
    state.confirmCb = cb;
    openModal(title, `<p style="color:#475569;line-height:1.65;font-size:14px;margin:0">${esc(message)}</p>`, `<button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
     <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-emerald'}" data-action="run-confirm">${esc(confirmLabel)}</button>`, false);
}
function startAutoRefreshLoop() {
    if (autoRefreshTimer)
        clearInterval(autoRefreshTimer);
    autoRefreshTimer = setInterval(() => {
        if (!state.isAdmin || !state.autoRefresh || document.hidden || state.saving)
            return;
        if (state.tab === 'enquiries' || state.tab === 'overview')
            loadEnquiries(true);
    }, 20000);
}
/* ============================================================================
 * SKT Online Admin — Event Delegation & Boot
 * ============================================================================ */
function ensureGlobalInputs() {
    if (!document.getElementById('global-multi-file')) {
        const m = document.createElement('input');
        m.type = 'file';
        m.id = 'global-multi-file';
        m.accept = 'image/*';
        m.multiple = true;
        m.style.display = 'none';
        document.body.appendChild(m);
    }
    if (!document.getElementById('global-single-file')) {
        const s = document.createElement('input');
        s.type = 'file';
        s.id = 'global-single-file';
        s.accept = 'image/*';
        s.style.display = 'none';
        document.body.appendChild(s);
    }
}
let pendingGalleryField = '';
let pendingSingleIds = { inp: '', pv: '' };
function refreshCollectionListDom() {
    const box = document.getElementById('collection-cards-box');
    if (box)
        box.innerHTML = collectionCardsHtml(state.tab);
}
function refreshEnquiryListDom() {
    const box = document.getElementById('enquiry-list-box');
    if (box)
        box.innerHTML = enquiryCardsHtml();
}
function captureVisibleSettingsForm() {
    if (state.tab !== 'settings')
        return;
    const f = document.querySelector('form[data-form="settings"]');
    if (!f)
        return;
    try {
        applySettingsFormToState(f.getAttribute('data-sub') || state.settingsSub, f);
    }
    catch { /* keep other settings safe */ }
}
function refreshSettingsDirtyBadge() {
    const text = (typeof settingsStatusText === 'function') ? settingsStatusText() : 'Press Save Settings Live to publish your changes';
    document.querySelectorAll('[data-settings-dirty-badge]').forEach((el) => { el.textContent = text; });
}
function readRoomsRawFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-room-row]'));
    return rows.map((row) => ({
        name: String(row.querySelector('[name="room_name"]')?.value || ''),
        price: String(row.querySelector('[name="room_price"]')?.value || ''),
        occupancy: String(row.querySelector('[name="room_occ"]')?.value || '')
    }));
}
function readItineraryRawFromDom() {
    const rows = Array.prototype.slice.call(document.querySelectorAll('[data-it-row]'));
    return rows.map((row) => ({
        title: String(row.querySelector('[name="it_title"]')?.value || ''),
        stay: String(row.querySelector('[name="it_stay"]')?.value || ''),
        meals: String(row.querySelector('[name="it_meals"]')?.value || ''),
        description: String(row.querySelector('[name="it_desc"]')?.value || '')
    }));
}
document.addEventListener('click', async (ev) => {
    const target = ev.target;
    if (!target)
        return;
    const el = target.closest('[data-action]');
    if (!el)
        return;
    const action = String(el.getAttribute('data-action') || '');
    if (action === 'modal-backdrop') {
        if (ev.target === el)
            closeModal();
        return;
    }
    ev.preventDefault();
    switch (action) {
        case 'nav': {
            captureVisibleSettingsForm();
            state.tab = el.getAttribute('data-tab') || 'overview';
            state.search = '';
            state.listFilter = 'all';
            state.catFilter = 'all';
            state.mobileNavOpen = false;
            try {
                window.history.replaceState(null, '', '#' + state.tab);
            }
            catch { /* ignore */ }
            if (state.tab === 'enquiries' || state.tab === 'overview')
                loadEnquiries(true);
            renderDashboard();
            window.scrollTo(0, 0);
            break;
        }
        case 'goto-settings': {
            captureVisibleSettingsForm();
            state.tab = 'settings';
            state.settingsSub = el.getAttribute('data-sub') || 'brand';
            state.mobileNavOpen = false;
            renderDashboard();
            window.scrollTo(0, 0);
            break;
        }
        case 'open-mobile-nav':
        case 'close-mobile-nav': {
            state.mobileNavOpen = action === 'open-mobile-nav';
            const sb = document.querySelector('.sidebar');
            const bd = document.querySelector('.side-backdrop');
            if (sb)
                sb.classList.toggle('mobile-open', state.mobileNavOpen);
            if (bd)
                bd.classList.toggle('show', state.mobileNavOpen);
            break;
        }
        case 'logout': {
            confirmAction('Sign Out?', 'You can sign back in anytime with your admin email and password.', 'Sign Out', () => { logout(true); }, false);
            break;
        }
        case 'auth-mode': {
            state.authMode = el.getAttribute('data-mode') || 'login';
            state.loginError = '';
            state.recoveryNotice = '';
            render();
            break;
        }
        case 'toggle-pw': {
            const inp = document.getElementById('login-password');
            if (inp) {
                const show = inp.type === 'password';
                inp.type = show ? 'text' : 'password';
                el.textContent = show ? 'Hide password' : 'Show password';
            }
            break;
        }
        case 'close-modal':
            closeModal();
            break;
        case 'run-confirm': {
            const cb = state.confirmCb;
            state.confirmCb = null;
            closeModal();
            if (cb)
                cb();
            break;
        }
        /* Content CRUD */
        case 'add-item':
            openEditor(el.getAttribute('data-col') || 'packages', -1);
            break;
        case 'edit-item':
            openEditor(el.getAttribute('data-col') || 'packages', Number(el.getAttribute('data-index') || 0));
            break;
        case 'quick-toggle': {
            const col = el.getAttribute('data-col') || '';
            const idx = Number(el.getAttribute('data-index') || 0);
            const field = el.getAttribute('data-field') || 'enabled';
            const item = state.content[col] && state.content[col][idx];
            if (!item)
                break;
            const prev = !!item[field];
            item[field] = !prev;
            refreshCollectionListDom();
            const ok = await persistContent(`${itemDisplayTitle(item)}: ${field === 'enabled' ? (item[field] ? 'now visible on site' : 'now hidden from site') : (item[field] ? 'featured' : 'removed from featured')}.`);
            if (!ok) {
                item[field] = prev;
                refreshCollectionListDom();
            }
            break;
        }
        case 'delete-item': {
            const col = el.getAttribute('data-col') || '';
            const idx = Number(el.getAttribute('data-index') || 0);
            const item = state.content[col] && state.content[col][idx];
            if (!item)
                break;
            confirmAction(`Delete "${itemDisplayTitle(item)}"?`, `This removes it from your website. You can add a new one later, or untick "Show on site" instead of deleting if you just want to hide it temporarily.`, 'Yes, Delete', async () => {
                const backup = state.content[col].slice();
                state.content[col].splice(idx, 1);
                renderMainOnly();
                const ok = await persistContent(`${itemDisplayTitle(item)} deleted from your website.`);
                if (!ok) {
                    state.content[col] = backup;
                    renderMainOnly();
                }
            });
            break;
        }
        /* Enquiries */
        case 'enquiry-filter':
            state.enquiryFilter = el.getAttribute('data-filter') || 'all';
            renderMainOnly();
            break;
        case 'refresh-enquiries':
            await loadEnquiries(false);
            break;
        case 'save-note': {
            const id = el.getAttribute('data-id') || '';
            const ta = document.getElementById('note-' + id);
            if (!ta)
                break;
            const val = ta.value.trim();
            el.textContent = 'Saving…';
            const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ notes: val }) });
            if (!res.ok) {
                pushToast(await apiErrorText(res, 'Could not save note.'), 'err');
                el.textContent = 'Save Note';
            }
            else {
                const local = state.enquiries.find((x) => x.id === id);
                if (local)
                    local.notes = val;
                pushToast('Private note saved.', 'ok');
                el.textContent = 'Save Note';
            }
            break;
        }
        case 'delete-enquiry': {
            const id = el.getAttribute('data-id') || '';
            confirmAction('Delete this enquiry?', 'The guest enquiry record and notes will be permanently removed from your database.', 'Delete Enquiry', async () => {
                const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
                if (!res.ok) {
                    pushToast(await apiErrorText(res, 'Could not delete enquiry.'), 'err');
                    return;
                }
                state.enquiries = state.enquiries.filter((x) => x.id !== id);
                renderMainOnly();
                pushToast('Enquiry deleted.', 'ok');
            });
            break;
        }
        /* Settings */
        case 'settings-sub':
            captureVisibleSettingsForm();
            state.settingsSub = el.getAttribute('data-sub') || 'brand';
            renderMainOnly();
            break;
        case 'add-hero-slide': {
            const list = readHeroSlidesFromDom();
            list.push({ id: `slide-${Date.now()}`, image: '', location: '', caption: '' });
            const box = document.getElementById('hero-slides-box');
            if (box)
                box.innerHTML = heroSlidesRowsHtml(list);
            break;
        }
        case 'remove-hero-slide': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const list = readHeroSlidesFromDom();
            list.splice(idx, 1);
            const box = document.getElementById('hero-slides-box');
            if (box)
                box.innerHTML = heroSlidesRowsHtml(list);
            break;
        }
        /* Images in modal editor */
        case 'pick-multi-upload': {
            pendingGalleryField = el.getAttribute('data-field') || 'images';
            const inp = document.getElementById('global-multi-file');
            if (inp)
                inp.click();
            break;
        }
        case 'add-image-url': {
            if (!state.editing)
                break;
            const field = el.getAttribute('data-field') || 'images';
            const urlInp = document.getElementById('gallery-url-' + field);
            const u = (urlInp?.value || '').trim();
            if (!u) {
                pushToast('Paste an image link first.', 'info');
                break;
            }
            if (!state.editing.imgs[field])
                state.editing.imgs[field] = [];
            state.editing.imgs[field].push(u);
            refreshEditorGalleryDom(field);
            break;
        }
        case 'remove-image': {
            if (!state.editing)
                break;
            const field = el.getAttribute('data-field') || 'images';
            const idx = Number(el.getAttribute('data-index') || 0);
            (state.editing.imgs[field] || []).splice(idx, 1);
            refreshEditorGalleryDom(field);
            break;
        }
        case 'make-main-image': {
            if (!state.editing)
                break;
            const field = el.getAttribute('data-field') || 'images';
            const idx = Number(el.getAttribute('data-index') || 0);
            const arr = state.editing.imgs[field] || [];
            if (idx > 0 && idx < arr.length) {
                const [picked] = arr.splice(idx, 1);
                arr.unshift(picked);
            }
            refreshEditorGalleryDom(field);
            break;
        }
        case 'upload-single-for': {
            pendingSingleIds = {
                inp: el.getAttribute('data-inp-id') || '',
                pv: el.getAttribute('data-pv-id') || ''
            };
            const inp = document.getElementById('global-single-file');
            if (inp)
                inp.click();
            break;
        }
        /* Itinerary & Rooms */
        case 'add-itinerary-day': {
            const list = readItineraryRawFromDom();
            list.push({ title: '', description: '', meals: '', stay: '' });
            const box = document.getElementById('itinerary-list-box');
            if (box)
                box.innerHTML = itineraryRowsHtml(list);
            break;
        }
        case 'remove-itinerary': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const list = readItineraryRawFromDom();
            list.splice(idx, 1);
            const box = document.getElementById('itinerary-list-box');
            if (box)
                box.innerHTML = itineraryRowsHtml(list);
            break;
        }
        case 'move-itinerary': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const dir = Number(el.getAttribute('data-dir') || '-1');
            const list = readItineraryRawFromDom();
            const to = idx + dir;
            if (to < 0 || to >= list.length)
                break;
            const tmp = list[idx];
            list[idx] = list[to];
            list[to] = tmp;
            const box = document.getElementById('itinerary-list-box');
            if (box)
                box.innerHTML = itineraryRowsHtml(list);
            break;
        }
        case 'add-room-type': {
            const list = readRoomsRawFromDom();
            list.push({ name: '', price: '', occupancy: '2 Adults' });
            const box = document.getElementById('roomcat-list-box');
            if (box)
                box.innerHTML = roomCatRowsHtml(list);
            break;
        }
        case 'remove-room': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const list = readRoomsRawFromDom();
            list.splice(idx, 1);
            const box = document.getElementById('roomcat-list-box');
            if (box)
                box.innerHTML = roomCatRowsHtml(list);
            break;
        }
        case 'add-blog-section': {
            const list = readBlogSectionsRawFromDom();
            list.push({ heading: '', paragraphsText: '', image: '' });
            const box = document.getElementById('blog-sections-box');
            if (box)
                box.innerHTML = blogSectionsRowsHtml(list);
            break;
        }
        case 'remove-blog-section': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const list = readBlogSectionsRawFromDom();
            list.splice(idx, 1);
            const box = document.getElementById('blog-sections-box');
            if (box)
                box.innerHTML = blogSectionsRowsHtml(list);
            break;
        }
        case 'move-blog-section': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const dir = Number(el.getAttribute('data-dir') || '-1');
            const list = readBlogSectionsRawFromDom();
            const to = idx + dir;
            if (to < 0 || to >= list.length)
                break;
            const tmp = list[idx];
            list[idx] = list[to];
            list[to] = tmp;
            const box = document.getElementById('blog-sections-box');
            if (box)
                box.innerHTML = blogSectionsRowsHtml(list);
            break;
        }
        case 'add-blog-faq': {
            const list = readBlogFaqsRawFromDom();
            list.push({ q: '', a: '' });
            const box = document.getElementById('blog-faqs-box');
            if (box)
                box.innerHTML = blogFaqsRowsHtml(list);
            break;
        }
        case 'remove-blog-faq': {
            const idx = Number(el.getAttribute('data-index') || 0);
            const list = readBlogFaqsRawFromDom();
            list.splice(idx, 1);
            const box = document.getElementById('blog-faqs-box');
            if (box)
                box.innerHTML = blogFaqsRowsHtml(list);
            break;
        }
        /* Backup / Security */
        case 'download-backup': {
            const payload = JSON.stringify(state.content, null, 2);
            const blob = new Blob([payload], { type: 'application/json' });
            const a = document.createElement('a');
            const stamp = new Date().toISOString().slice(0, 10);
            a.href = URL.createObjectURL(blob);
            a.download = `talib-tours-backup-${stamp}.json`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
            pushToast('Backup file downloaded to your device.', 'ok');
            break;
        }
        case 'restore-backup': {
            const inp = document.getElementById('restore-file-input');
            if (inp)
                inp.click();
            break;
        }
        case 'copy-sql': {
            const pre = document.getElementById('admin-add-sql');
            if (pre && navigator.clipboard) {
                try {
                    await navigator.clipboard.writeText(pre.textContent || '');
                    pushToast('SQL copied to clipboard.', 'ok');
                }
                catch {
                    pushToast('Select and copy the SQL manually.', 'info');
                }
            }
            break;
        }
        default:
            break;
    }
});
document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (!el)
        return;
    if (typeof el.closest === 'function' && el.closest('form[data-form="settings"]')) {
        state.settingsDirty = true;
        refreshSettingsDirtyBadge();
    }
    if (el.id === 'list-search') {
        state.search = el.value;
        refreshCollectionListDom();
        return;
    }
    if (el.id === 'enq-search') {
        state.search = el.value;
        refreshEnquiryListDom();
        return;
    }
    if (el.classList.contains('color-swatch') && el.nextElementSibling) {
        el.nextElementSibling.value = el.value;
        return;
    }
    const pvId = el.getAttribute('data-pv-id');
    if (pvId) {
        const pv = document.getElementById(pvId);
        if (pv) {
            const v = el.value.trim();
            if (v) {
                pv.src = imgUrl(v);
                pv.style.display = 'block';
            }
            else
                pv.style.display = 'none';
        }
    }
});
document.addEventListener('change', async (ev) => {
    const el = ev.target;
    if (!el)
        return;
    if (el.tagName === 'SELECT' && el.hasAttribute('data-enq-id')) {
        const sel = el;
        const id = sel.getAttribute('data-enq-id') || '';
        await updateEnquiryStatus(id, sel.value);
        refreshEnquiryListDom();
        return;
    }
    if (el.id === 'auto-refresh-toggle') {
        state.autoRefresh = el.checked;
        return;
    }
    if (el.id === 'list-cat-select') {
        state.catFilter = el.value;
        refreshCollectionListDom();
        return;
    }
    if (el.id === 'global-multi-file') {
        const inp = el;
        const files = inp.files;
        const field = pendingGalleryField || 'images';
        inp.value = '';
        if (!files || !files.length || !state.editing)
            return;
        await uploadFilesList(files, (urls) => {
            if (!state.editing)
                return;
            if (!state.editing.imgs[field])
                state.editing.imgs[field] = [];
            state.editing.imgs[field].push(...urls);
            refreshEditorGalleryDom(field);
        }, document.getElementById('gallery-status'));
        return;
    }
    if (el.id === 'global-single-file') {
        const inp = el;
        const files = inp.files;
        inp.value = '';
        if (!files || !files.length)
            return;
        const ids = pendingSingleIds;
        const targetInp = document.getElementById(ids.inp);
        if (!targetInp)
            return;
        const btn = targetInp.parentElement ? targetInp.parentElement.querySelector('button') : null;
        const prevLabel = btn ? btn.innerHTML : '';
        if (btn)
            btn.textContent = 'Uploading…';
        try {
            const url = await uploadImage(files[0]);
            targetInp.value = url;
            const pv = document.getElementById(ids.pv);
            if (pv) {
                pv.src = url;
                pv.style.display = 'block';
            }
            pushToast('Photo uploaded! Press Save to publish.', 'ok');
        }
        catch (e) {
            pushToast(e.message || 'Upload failed.', 'err');
        }
        finally {
            if (btn)
                btn.innerHTML = prevLabel;
        }
        return;
    }
    if (el.id === 'restore-file-input') {
        const inp = el;
        const file = inp.files && inp.files[0];
        inp.value = '';
        if (!file)
            return;
        try {
            const txt = await file.text();
            const parsed = JSON.parse(txt);
            if (!parsed || typeof parsed !== 'object' || !parsed.settings || !Array.isArray(parsed.packages)) {
                pushToast('This file does not look like a valid website backup JSON.', 'err');
                return;
            }
            confirmAction('Restore Website Backup?', `This replaces your website's current packages, destinations, hotels, vehicles, testimonials, FAQs, blog posts and settings with the backup from "${file.name}".`, 'Yes, Restore Backup', async () => {
                state.content = normalizeContent(parsed);
                const ok = await persistContent('Backup restored! Your live website updates within ~15 seconds.');
                if (ok)
                    renderMainOnly();
            }, false);
        }
        catch {
            pushToast('Could not read that file — please select a .json backup file.', 'err');
        }
    }
});
document.addEventListener('submit', async (ev) => {
    const form = ev.target;
    if (!form || !form.getAttribute('data-form'))
        return;
    ev.preventDefault();
    const kind = String(form.getAttribute('data-form'));
    const submitBtn = form.querySelector('button[type="submit"]');
    if (kind === 'login') {
        const fd = new FormData(form);
        const email = String(fd.get('email') || '').trim();
        const password = String(fd.get('password') || '');
        state.lastLoginEmail = email;
        state.loginError = '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Signing in…';
        }
        try {
            await loginWithPassword(email, password);
            state.loadingInitial = true;
            await fetchAndInitContent();
            state.loadingInitial = false;
            state.tab = 'overview';
            render();
            loadEnquiries(true);
        }
        catch (e) {
            state.loadingInitial = false;
            state.loginError = e.message || 'Sign in failed. Please check your details.';
            render();
        }
        return;
    }
    if (kind === 'forgot') {
        const fd = new FormData(form);
        const email = String(fd.get('email') || '').trim();
        if (!email)
            return;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending…';
        }
        try {
            const res = await fetch(`${CONFIG.url}/auth/v1/recover`, {
                method: 'POST',
                headers: headersPublic({ 'Content-Type': 'application/json' }),
                body: JSON.stringify({ email })
            });
            if (!res.ok) {
                state.recoveryNotice = 'Supabase could not accept a reset request for that email right now. Please use the guaranteed steps above (Supabase Dashboard → Authentication → Users → click your user → update password).';
            }
            else {
                state.recoveryNotice = `Recovery request sent to Supabase for ${email}. Honest note: free Supabase projects often do NOT deliver reset emails to inboxes. If no email arrives within 2 minutes, please use the guaranteed Supabase Dashboard → Authentication → Users steps above instead — no email is needed there.`;
            }
            state.authMode = 'forgot';
            render();
        }
        catch {
            state.recoveryNotice = 'Network error while contacting login server. Please check your internet and try again.';
            render();
        }
        return;
    }
    if (kind === 'recovery') {
        const fd = new FormData(form);
        const pw = String(fd.get('password') || '');
        const cf = String(fd.get('confirm') || '');
        if (pw.length < 8) {
            pushToast('Password must be at least 8 characters.', 'err');
            return;
        }
        if (pw !== cf) {
            pushToast('Both passwords do not match.', 'err');
            return;
        }
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving…';
        }
        try {
            await changePassword(pw);
            state.isAdmin = await checkAdminMembership();
            if (state.isAdmin) {
                await fetchAndInitContent();
                state.authMode = 'login';
                state.tab = 'overview';
                render();
                pushToast('Password updated and you are now signed in!', 'ok');
                loadEnquiries(true);
            }
            else {
                await logout(false);
                state.authMode = 'login';
                state.loginError = 'Password saved, but this email is not on the admin allowlist.';
                render();
            }
        }
        catch (e) {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Save New Password';
            }
            pushToast(e.message || 'Could not update password.', 'err');
        }
        return;
    }
    if (kind === 'item-editor') {
        await readEditorForm(form);
        return;
    }
    if (kind === 'settings') {
        const sub = form.getAttribute('data-sub') || state.settingsSub;
        state.settingsSaveError = '';
        try {
            await saveSettingsForm(sub, form);
        }
        catch (e) {
            state.settingsSaveError = (e && e.message) ? String(e.message) : 'Could not save settings. Please check your internet and press Save Settings Live again.';
            pushToast(state.settingsSaveError, 'err');
        }
        if (state.tab === 'settings')
            renderMainOnly();
        return;
    }
    if (kind === 'change-password') {
        const fd = new FormData(form);
        const pw = String(fd.get('newpw') || '');
        const cf = String(fd.get('confirmpw') || '');
        if (pw.length < 8) {
            pushToast('Please use at least 8 characters for your password.', 'err');
            return;
        }
        if (pw !== cf) {
            pushToast('Password and confirmation do not match.', 'err');
            return;
        }
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Updating…';
        }
        try {
            await changePassword(pw);
            form.reset();
            pushToast('Your password has been changed successfully! Use it next time you sign in.', 'ok');
        }
        catch (e) {
            pushToast(e.message || 'Could not change password.', 'err');
        }
        finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Update Password';
            }
        }
    }
});
/* ------------------------------ Recovery Link Hash ------------------------------ */
async function handleRecoveryHash() {
    const hash = window.location.hash || '';
    if (hash.indexOf('access_token=') === -1)
        return false;
    const clean = hash.replace(/^#/, '');
    const params = new URLSearchParams(clean);
    const token = params.get('access_token') || '';
    const refresh = params.get('refresh_token') || '';
    const type = params.get('type') || '';
    if (!token)
        return false;
    try {
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
    }
    catch { /* ignore */ }
    const res = await fetch(`${CONFIG.url}/auth/v1/user`, {
        headers: { apikey: CONFIG.anonKey, Authorization: `Bearer ${token}` }
    }).catch(() => null);
    const user = res && res.ok ? await res.json() : null;
    if (!user || !user.id)
        return false;
    const s = {
        access_token: token,
        refresh_token: refresh,
        expires_at: Math.floor(Date.now() / 1000) + Number(params.get('expires_in') || 3600),
        user: { id: user.id, email: user.email }
    };
    persistSession(s);
    state.session = s;
    state.user = user;
    if (type === 'recovery') {
        state.authMode = 'recovery';
        return true;
    }
    state.isAdmin = await checkAdminMembership();
    if (state.isAdmin) {
        await fetchAndInitContent();
        state.authMode = 'login';
    }
    return true;
}
/* ----------------------------------- Boot ----------------------------------- */
async function init() {
    try {
        const h = String(window.location.hash || '').replace('#', '');
        if (TABS.some((t) => t.id === h))
            state.tab = h;
    }
    catch { /* ignore */ }
    state.booting = true;
    render();
    if (!IS_CONFIGURED) {
        state.booting = false;
        render();
        return;
    }
    try {
        const handledHash = await handleRecoveryHash();
        if (handledHash && state.authMode === 'recovery') {
            state.booting = false;
            render();
            return;
        }
        if (!state.user) {
            const saved = loadSavedSession();
            if (saved) {
                persistSession(saved);
                state.session = saved;
                state.user = saved.user;
                const nowSec = Math.floor(Date.now() / 1000);
                if (nowSec >= (saved.expires_at || 0) - 60) {
                    await refreshSession();
                }
                if (state.session) {
                    state.isAdmin = await checkAdminMembership();
                    if (state.isAdmin) {
                        await fetchAndInitContent();
                    }
                    else {
                        await logout(false);
                        state.loginError = 'Your session is not linked to an admin account. Please sign in with the owner account.';
                    }
                }
            }
        }
        if (state.isAdmin) {
            // Enquiries load in background after first paint
            setTimeout(() => loadEnquiries(true), 300);
        }
    }
    catch (e) {
        state.loginError = e && e.message ? e.message : 'Could not connect to the database right now. Please check your internet.';
    }
    finally {
        state.booting = false;
        render();
    }
}
init();
