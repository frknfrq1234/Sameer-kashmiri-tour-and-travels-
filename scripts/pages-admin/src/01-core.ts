/* ============================================================================
 * SKT Online Admin — Core: state, Supabase Auth/REST/Storage, helpers
 * Runs 100% in the browser on GitHub Pages. No demo password, real Supabase Auth.
 * Talks directly to Supabase via REST with RLS enforced in Postgres.
 * ============================================================================ */

interface SKTConfig {
  url: string;
  anonKey: string;
  basePath: string;
  siteUrl: string;
  logoUrl?: string;
}

interface SessionData {
  access_token: string;
  refresh_token: string;
  expires_at: number; // epoch seconds
  user: { id: string; email?: string };
}

interface ToastItem { id: number; text: string; kind: 'ok' | 'err' | 'info' }

const CONFIG: SKTConfig = (window as unknown as { __SKT_CONFIG__: SKTConfig }).__SKT_CONFIG__ || {
  url: '', anonKey: '', basePath: '', siteUrl: '', logoUrl: ''
};
const SEED_DATA: any = (window as unknown as { __SKT_SEED__: unknown }).__SKT_SEED__ || {};
const IS_CONFIGURED = Boolean(CONFIG.url && CONFIG.anonKey);
const SESSION_KEY = 'skt_admin_session_v1';

type TabId = 'overview' | 'enquiries' | 'packages' | 'destinations' | 'hotels' | 'vehicles' | 'testimonials' | 'faqs' | 'blogPosts' | 'settings' | 'security';

const TABS: { id: TabId; label: string; icon: string; sub: string }[] = [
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
  tab: 'overview' as TabId,
  settingsSub: 'brand' as string,
  session: null as SessionData | null,
  user: null as { id: string; email?: string } | null,
  isAdmin: false,
  adminChecked: false,
  content: null as any,
  contentUpdatedAt: '',
  enquiries: [] as any[],
  enquiriesLoadedAt: 0,
  loadingEnquiries: false,
  loadingInitial: false,
  saving: false,
  settingsDirty: false,
  settingsSaveError: '',
  settingsLastSavedAt: '',
  booting: true,
  authMode: 'login' as 'login' | 'forgot' | 'recovery',
  loginError: '',
  recoveryNotice: '',
  search: '',
  catFilter: 'all',
  listFilter: 'all',
  enquiryFilter: 'all',
  autoRefresh: true,
  mobileNavOpen: false,
  editing: null as null | { col: string; index: number; item: any; isNew: boolean; imgs: Record<string, string[]> },
  lastLoginEmail: '',
  confirmCb: null as null | (() => void),
  confirmMeta: { title: '', message: '', confirmLabel: 'Confirm', danger: true } as any
};

const toastItems: ToastItem[] = [];
let toastCounter = 1;
let autoRefreshTimer: ReturnType<typeof setInterval> | null = null;

function esc(v: unknown): string {
  return String(v === null || v === undefined ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatINR(n: unknown): string {
  const num = Number(n || 0);
  try { return '₹' + num.toLocaleString('en-IN'); } catch { return '₹' + num; }
}

function slugify(text: string): string {
  return String(text || '')
    .toLowerCase().trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

function nextId(list: any[]): number {
  let max = 0;
  for (const item of list || []) {
    const n = Number(item && item.id);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return max + 1;
}

function splitLines(text: string): string[] {
  return String(text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function linesText(arr: unknown): string {
  return Array.isArray(arr) ? arr.map((x) => String(x || '')).filter(Boolean).join('\n') : '';
}

function imgUrl(src: string): string {
  const s = String(src || '').trim();
  if (!s) return '';
  if (/^https?:\/\//i.test(s) || s.startsWith('data:')) return s;
  if (s.startsWith('/')) return `${CONFIG.siteUrl || ''}${s}`;
  return s;
}

function timeAgo(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function pushToast(text: string, kind: 'ok' | 'err' | 'info' = 'ok') {
  const id = toastCounter++;
  toastItems.push({ id, text, kind });
  renderToasts();
  setTimeout(() => {
    const idx = toastItems.findIndex((t) => t.id === id);
    if (idx >= 0) { toastItems.splice(idx, 1); renderToasts(); }
  }, kind === 'err' ? 7000 : 4500);
}

function renderToasts() {
  let host = document.getElementById('toast-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toast-host';
    document.body.appendChild(host);
  }
  host.innerHTML = toastItems.map((t) =>
    `<div class="toast toast-${t.kind}"><span>${t.kind === 'ok' ? '✓' : t.kind === 'err' ? '!' : 'i'}</span><p>${esc(t.text)}</p></div>`
  ).join('');
}

function iconSvg(name: string): string {
  const paths: Record<string, string> = {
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

function logoSvg(size = 40): string {
  const src = (state.content && state.content.settings && state.content.settings.logoUrl) || '';
  if (src) return `<img src="${esc(imgUrl(src))}" alt="Logo" style="width:${size}px;height:${size}px;border-radius:12px;object-fit:contain;background:#fff;padding:4px"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0E3B2E"/><circle cx="32" cy="32" r="27" stroke="#C99A3B" stroke-width="1.5"/><path d="M12 45 L24 24 L31 35 L38 19 L53 45 Z" fill="#F7F5EF"/><path d="M24 24 L28 30 L24 32 L20.5 28.5 Z" fill="#fff"/><path d="M38 19 L43 27 L38.5 29 L33 26 Z" fill="#fff"/></svg>`;
}

/* ---------------------------- Session helpers ---------------------------- */

function persistSession(s: SessionData | null) {
  state.session = s;
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* ignore storage quota */ }
}

function loadSavedSession(): SessionData | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !s.access_token || !s.refresh_token) return null;
    return s as SessionData;
  } catch { return null; }
}

function headersPublic(extra: Record<string, string> = {}): Record<string, string> {
  const h: Record<string, string> = { apikey: CONFIG.anonKey, ...extra };
  if (CONFIG.anonKey.startsWith('eyJ')) h.Authorization = `Bearer ${CONFIG.anonKey}`;
  return h;
}

async function refreshSession(): Promise<boolean> {
  if (!state.session || !state.session.refresh_token) return false;
  try {
    const res = await fetch(`${CONFIG.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: headersPublic({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ refresh_token: state.session.refresh_token })
    });
    if (!res.ok) return false;
    const data = await res.json();
    const s: SessionData = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || state.session.refresh_token,
      expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600),
      user: data.user || state.session.user
    };
    persistSession(s);
    state.user = s.user;
    return true;
  } catch { return false; }
}

async function getToken(forceRefresh = false): Promise<string | null> {
  if (!state.session) return null;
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

async function authHeaders(extra: Record<string, string> = {}, forceRefresh = false): Promise<Record<string, string>> {
  const token = await getToken(forceRefresh);
  const h: Record<string, string> = { apikey: CONFIG.anonKey, ...extra };
  if (token) h.Authorization = `Bearer ${token}`;
  else if (CONFIG.anonKey.startsWith('eyJ')) h.Authorization = `Bearer ${CONFIG.anonKey}`;
  return h;
}

async function sbRest(pathAndQuery: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers = await authHeaders({ 'Content-Type': 'application/json', ...((init.headers as Record<string, string>) || {}) });
  const res = await fetch(`${CONFIG.url}/rest/v1/${pathAndQuery}`, { ...init, headers, cache: 'no-store' });
  if (res.status === 401 && retry) {
    const ok = await refreshSession();
    if (ok) return sbRest(pathAndQuery, init, false);
  }
  return res;
}

async function apiErrorText(res: Response, fallback: string): Promise<string> {
  try {
    const j = await res.json();
    if (j && (j.error_description || j.msg || j.message)) return String(j.error_description || j.msg || j.message);
    if (j && j.error && typeof j.error === 'string') return j.error;
  } catch { /* non-json */ }
  if (res.status === 401 || res.status === 403) return 'You do not have permission for that action (or your session expired). Please sign in again.';
  return fallback || `Request failed (HTTP ${res.status})`;
}

async function checkAdminMembership(): Promise<boolean> {
  if (!state.session || !state.session.user || !state.user) return false;
  const uid = state.session.user.id || state.user.id;
  try {
    const res = await sbRest(`skt_admins?user_id=eq.${encodeURIComponent(uid)}&select=user_id&limit=1`);
    if (!res.ok) return false;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch { return false; }
}

async function loginWithPassword(email: string, password: string): Promise<void> {
  const res = await fetch(`${CONFIG.url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: headersPublic({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ email: email.trim(), password })
  });
  if (!res.ok) {
    let msg = 'Incorrect email or password. Please try again.';
    try {
      const j = await res.json();
      if (j && (j.error_description || j.msg)) msg = String(j.error_description || j.msg);
    } catch { /* default */ }
    throw new Error(msg);
  }
  const data = await res.json();
  const s: SessionData = {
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

async function logout(shouldRender = true): Promise<void> {
  const token = state.session ? state.session.access_token : null;
  if (token) {
    try {
      await fetch(`${CONFIG.url}/auth/v1/logout`, {
        method: 'POST',
        headers: { apikey: CONFIG.anonKey, Authorization: `Bearer ${token}` }
      });
    } catch { /* best effort */ }
  }
  persistSession(null);
  state.user = null;
  state.isAdmin = false;
  state.content = null;
  state.enquiries = [];
  if (shouldRender) render();
}

async function changePassword(newPassword: string): Promise<void> {
  const headers = await authHeaders({ 'Content-Type': 'application/json' });
  const res = await fetch(`${CONFIG.url}/auth/v1/user`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ password: newPassword })
  });
  if (!res.ok) throw new Error(await apiErrorText(res, 'Could not change password.'));
}

/* ---------------------------- Content & Enquiries ---------------------------- */

function normalizeContent(raw: any): any {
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

async function fetchAndInitContent(): Promise<void> {
  const res = await sbRest('skt_content?id=eq.1&select=data,updated_at');
  if (!res.ok) throw new Error(await apiErrorText(res, 'Could not read website content from Supabase. Did you run the setup SQL?'));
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
  if (!ins.ok) throw new Error(await apiErrorText(ins, 'Could not initialize website content. Please check SQL setup.'));
  state.content = initial;
  state.contentUpdatedAt = nowIso;
}

async function persistContent(message: string): Promise<boolean> {
  if (state.saving || !state.content) return false;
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
    if (!res.ok) throw new Error(await apiErrorText(res, 'Saving failed — your changes were not published.'));
    state.contentUpdatedAt = nowIso;
    pushToast(message || 'Saved! Your live website updates within ~15 seconds.', 'ok');
    return true;
  } catch (e: any) {
    pushToast(e && e.message ? e.message : 'Could not save changes. Please check your internet and try again.', 'err');
    return false;
  } finally {
    state.saving = false;
    updateSavePill();
  }
}

function updateSavePill() {
  const el = document.getElementById('save-pill');
  if (!el) return;
  if (state.saving) {
    el.className = 'status-pill status-saving';
    el.innerHTML = '<span class="spin"></span> Saving to website…';
  } else if (state.contentUpdatedAt) {
    el.className = 'status-pill status-ok';
    el.textContent = '✓ Saved live · ' + timeAgo(state.contentUpdatedAt).split(', ').slice(1).join(' ');
  } else {
    el.className = 'status-pill status-ok';
    el.textContent = '✓ Live Sync On';
  }
}

async function loadEnquiries(silent = false): Promise<void> {
  if (state.loadingEnquiries) return;
  state.loadingEnquiries = true;
  if (!silent && state.tab === 'enquiries') renderMainOnly();
  try {
    const res = await sbRest('skt_enquiries?select=*&order=created_at.desc&limit=500');
    if (!res.ok) throw new Error(await apiErrorText(res, 'Could not load enquiries.'));
    state.enquiries = await res.json();
    state.enquiriesLoadedAt = Date.now();
    const badge = document.getElementById('nav-enquiry-badge');
    if (badge) {
      const n = state.enquiries.filter((e) => e.status === 'new').length;
      badge.textContent = String(n);
      badge.style.display = n > 0 ? 'inline-flex' : 'none';
    }
    if (state.tab === 'enquiries' || state.tab === 'overview') renderMainOnly();
  } catch (e: any) {
    if (!silent) pushToast(e.message || 'Could not load enquiries.', 'err');
  } finally {
    state.loadingEnquiries = false;
  }
}

async function updateEnquiryStatus(id: string, status: string) {
  const prev = state.enquiries.find((e) => e.id === id);
  const oldStatus = prev ? prev.status : '';
  if (prev) prev.status = status;
  const res = await sbRest(`skt_enquiries?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status })
  });
  if (!res.ok) {
    if (prev) prev.status = oldStatus;
    pushToast(await apiErrorText(res, 'Could not update status.'), 'err');
  } else {
    pushToast(`Enquiry marked as ${status}.`, 'ok');
    loadEnquiries(true);
  }
}

/* ---------------------------- Image Upload (Supabase Storage) ---------------------------- */

async function compressForUpload(file: File): Promise<{ blob: Blob; mime: string; ext: string }> {
  const origMime = (file.type || '').toLowerCase();
  const lower = (file.name || '').toLowerCase();
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const rawFallback = () => {
    const mime = allowed.indexOf(origMime) >= 0 ? origMime : (lower.endsWith('.png') ? 'image/png' : lower.endsWith('.webp') ? 'image/webp' : 'image/jpeg');
    const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : mime === 'image/gif' ? 'gif' : 'jpg';
    return { blob: file, mime, ext };
  };
  if (origMime === 'image/gif' || lower.endsWith('.gif')) {
    if (file.size > 5 * 1024 * 1024) throw new Error(`"${file.name}" is larger than 5 MB.`);
    return rawFallback();
  }
  try {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('decode-failed'));
        el.src = url;
      });
      const maxDim = 1800;
      const nw = img.naturalWidth || 1200;
      const nh = img.naturalHeight || 800;
      if (!img.naturalWidth) return rawFallback();
      const scale = Math.min(1, maxDim / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return rawFallback();
      ctx.drawImage(img, 0, 0, w, h);
      const testUrl = canvas.toDataURL('image/webp', 0.82);
      const supportsWebp = testUrl.indexOf('data:image/webp') === 0;
      const mime = supportsWebp ? 'image/webp' : 'image/jpeg';
      const ext = supportsWebp ? 'webp' : 'jpg';
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.82));
      if (blob && blob.size > 0 && blob.size < 5 * 1024 * 1024) return { blob, mime, ext };
      return rawFallback();
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    // Environment/browser cannot decode image on canvas (or iPhone HEIC) — upload original safely if valid image type
    const out = rawFallback();
    if (!file.type && /\.(jpe?g|png|webp)$/i.test(lower)) {
      return { ...out };
    }
    if (allowed.indexOf(origMime) < 0) {
      throw new Error(`Please upload a JPG, PNG or WebP photo (file: "${file.name}").`);
    }
    if (out.blob.size > 5 * 1024 * 1024) throw new Error(`"${file.name}" is larger than 5 MB.`);
    return out;
  }
}

async function uploadImage(file: File): Promise<string> {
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

async function uploadFilesList(files: FileList | File[], onDone: (urls: string[]) => void, statusEl?: HTMLElement | null) {
  const arr = Array.prototype.slice.call(files) as File[];
  if (!arr.length) return;
  const uploaded: string[] = [];
  try {
    for (let i = 0; i < arr.length; i++) {
      if (statusEl) statusEl.textContent = `Uploading photo ${i + 1} of ${arr.length}…`;
      const u = await uploadImage(arr[i]);
      uploaded.push(u);
    }
    onDone(uploaded);
    pushToast(`${uploaded.length} photo${uploaded.length === 1 ? '' : 's'} uploaded! Remember to click Save.`, 'ok');
  } catch (e: any) {
    pushToast(e.message || 'Photo upload failed.', 'err');
    if (uploaded.length) onDone(uploaded);
  } finally {
    if (statusEl) statusEl.textContent = '';
  }
}
