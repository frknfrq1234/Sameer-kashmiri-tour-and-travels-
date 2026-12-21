import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { hashPassword } from './crypto';

const DB_FILE = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'site.db');

type GlobalWithDb = typeof globalThis & {
  __skSqlite?: DatabaseSync;
  __skDbInitialized?: boolean;
};
const globalForDb = globalThis as GlobalWithDb;

export function getDb(): DatabaseSync {
  if (!globalForDb.__skSqlite) {
    fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    let handle: DatabaseSync | null = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      try {
        const candidate = new DatabaseSync(DB_FILE);
        candidate.exec('PRAGMA busy_timeout = 20000;');
        candidate.exec('PRAGMA journal_mode = WAL;');
        candidate.exec('PRAGMA foreign_keys = ON;');
        handle = candidate;
        break;
      } catch (err) {
        if (attempt === 24 || !String((err as Error)?.message || '').includes('locked')) throw err;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
      }
    }
    globalForDb.__skSqlite = handle as DatabaseSync;
  }
  if (!globalForDb.__skDbInitialized) {
    initializeSchema(globalForDb.__skSqlite);
    globalForDb.__skDbInitialized = true;
  }
  return globalForDb.__skSqlite;
}

function initializeSchema(db: DatabaseSync) {
  // Serialize concurrent schema creation/seeding across worker processes with an immediate write lock.
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(`
    CREATE TABLE IF NOT EXISTS administrators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'SUPER_ADMIN',
      is_active INTEGER NOT NULL DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL REFERENCES administrators(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL,
      ip TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

    CREATE TABLE IF NOT EXISTS tour_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      nights INTEGER NOT NULL DEFAULT 3,
      days INTEGER NOT NULL DEFAULT 4,
      route TEXT NOT NULL DEFAULT '',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      images TEXT NOT NULL DEFAULT '[]',
      hotel_category TEXT NOT NULL DEFAULT '3★ Deluxe',
      hotel_info TEXT NOT NULL DEFAULT '',
      transport_details TEXT NOT NULL DEFAULT '',
      meals TEXT NOT NULL DEFAULT '',
      itinerary TEXT NOT NULL DEFAULT '[]',
      activities TEXT NOT NULL DEFAULT '[]',
      inclusions TEXT NOT NULL DEFAULT '[]',
      exclusions TEXT NOT NULL DEFAULT '[]',
      terms TEXT NOT NULL DEFAULT '',
      badge TEXT NOT NULL DEFAULT '',
      rating REAL NOT NULL DEFAULT 4.8,
      featured INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_packages_enabled ON tour_packages(enabled, category);

    CREATE TABLE IF NOT EXISTS destinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      region TEXT NOT NULL DEFAULT 'Central Kashmir',
      tagline TEXT NOT NULL DEFAULT '',
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      gallery TEXT NOT NULL DEFAULT '[]',
      best_time TEXT NOT NULL DEFAULT '',
      duration TEXT NOT NULL DEFAULT '',
      distance_info TEXT NOT NULL DEFAULT '',
      altitude TEXT NOT NULL DEFAULT '',
      attractions TEXT NOT NULL DEFAULT '[]',
      activities TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      enquiry_type TEXT NOT NULL DEFAULT 'tour',
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      arrival_date TEXT,
      departure_date TEXT,
      adults INTEGER NOT NULL DEFAULT 0,
      children INTEGER NOT NULL DEFAULT 0,
      preferred_destination TEXT NOT NULL DEFAULT '',
      package_id INTEGER REFERENCES tour_packages(id) ON DELETE SET NULL,
      package_name TEXT NOT NULL DEFAULT '',
      hotel_category TEXT NOT NULL DEFAULT '',
      selected_hotel TEXT NOT NULL DEFAULT '',
      selected_vehicle TEXT NOT NULL DEFAULT '',
      special_requirements TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'New',
      internal_notes TEXT NOT NULL DEFAULT '',
      email_status TEXT NOT NULL DEFAULT 'not_sent',
      source TEXT DEFAULT 'website',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
    CREATE INDEX IF NOT EXISTS idx_bookings_created ON bookings(created_at DESC);

    CREATE TABLE IF NOT EXISTS vehicles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      seats INTEGER NOT NULL DEFAULT 4,
      luggage INTEGER NOT NULL DEFAULT 2,
      price_per_day REAL NOT NULL DEFAULT 0,
      airport_pickup_price REAL NOT NULL DEFAULT 0,
      features TEXT NOT NULL DEFAULT '[]',
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hotels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      location TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT '3★ Deluxe',
      stars INTEGER NOT NULL DEFAULT 3,
      rating REAL NOT NULL DEFAULT 4.6,
      reviews_count INTEGER NOT NULL DEFAULT 100,
      price_per_night REAL NOT NULL DEFAULT 0,
      room_categories TEXT NOT NULL DEFAULT '[]',
      facilities TEXT NOT NULL DEFAULT '[]',
      images TEXT NOT NULL DEFAULT '[]',
      description TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 1,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      rating REAL NOT NULL DEFAULT 5,
      review TEXT NOT NULL,
      trip TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      enabled INTEGER NOT NULL DEFAULT 1,
      featured INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'General',
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL DEFAULT '',
      url TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      alt TEXT NOT NULL DEFAULT '',
      mime TEXT NOT NULL DEFAULT 'image/webp',
      size INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'upload',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_media_category ON media(category);

    CREATE TABLE IF NOT EXISTS email_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      business_email TEXT NOT NULL DEFAULT '',
      notification_email TEXT NOT NULL DEFAULT '',
      from_email TEXT NOT NULL DEFAULT '',
      from_name TEXT NOT NULL DEFAULT '',
      provider TEXT NOT NULL DEFAULT 'smtp',
      smtp_host TEXT NOT NULL DEFAULT '',
      smtp_port INTEGER NOT NULL DEFAULT 587,
      smtp_secure INTEGER NOT NULL DEFAULT 0,
      smtp_user TEXT NOT NULL DEFAULT '',
      smtp_password_enc TEXT NOT NULL DEFAULT '',
      customer_subject TEXT NOT NULL DEFAULT '',
      customer_body TEXT NOT NULL DEFAULT '',
      admin_subject TEXT NOT NULL DEFAULT '',
      admin_body TEXT NOT NULL DEFAULT '',
      booking_confirmation_message TEXT NOT NULL DEFAULT '',
      auto_reply_enabled INTEGER NOT NULL DEFAULT 1,
      notify_admin_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      reset_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      path TEXT NOT NULL DEFAULT '',
      label TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_events_type_time ON site_events(type, created_at);

    CREATE TABLE IF NOT EXISTS personalities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      era TEXT NOT NULL DEFAULT '',
      field TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Scholar & Thinker',
      short_summary TEXT NOT NULL DEFAULT '',
      biography TEXT NOT NULL DEFAULT '[]',
      achievements TEXT NOT NULL DEFAULT '[]',
      contribution TEXT NOT NULL DEFAULT '[]',
      portrait_image TEXT NOT NULL DEFAULT '',
      portrait_alt TEXT NOT NULL DEFAULT '',
      sources TEXT NOT NULL DEFAULT '[]',
      notes_on_sources TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 1,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL DEFAULT 'Travel Stories',
      excerpt TEXT NOT NULL DEFAULT '',
      cover_image TEXT NOT NULL DEFAULT '',
      read_minutes INTEGER NOT NULL DEFAULT 5,
      published_date TEXT NOT NULL DEFAULT '',
      author TEXT NOT NULL DEFAULT '',
      intro TEXT NOT NULL DEFAULT '',
      sections TEXT NOT NULL DEFAULT '[]',
      tips TEXT NOT NULL DEFAULT '[]',
      faqs TEXT NOT NULL DEFAULT '[]',
      tags TEXT NOT NULL DEFAULT '[]',
      featured INTEGER NOT NULL DEFAULT 1,
      enabled INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER,
      admin_name TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      entity TEXT NOT NULL DEFAULT '',
      entity_id TEXT NOT NULL DEFAULT '',
      detail TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  const seeded = db.prepare('SELECT value FROM website_settings WHERE key = ?').get('_seed_version');
  if (!seeded) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { seedDatabase } = require('./seed') as { seedDatabase: (db: DatabaseSync) => void };
    seedDatabase(db);
  }

  const adminCount = db.prepare('SELECT COUNT(*) AS c FROM administrators').get() as { c: number };
  if (adminCount.c === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@sameerkashmiri.com').trim().toLowerCase();
    const password = process.env.ADMIN_INITIAL_PASSWORD || 'SameerAdmin@2026';
    db.prepare('INSERT INTO administrators (name, email, password_hash, role) VALUES (?, ?, ?, ?)').run(
      'Sameer Kashmiri Administrator',
      email,
      hashPassword(password),
      'SUPER_ADMIN'
    );
  }

  // Ensure initial admin exists with admin credentials if only seeded users removed? Keep above only.
  const emailRow = db.prepare('SELECT id FROM email_settings WHERE id = 1').get();
  if (!emailRow) {
    db.prepare(`
      INSERT INTO email_settings (
        id, business_email, notification_email, from_email, from_name,
        customer_subject, customer_body, admin_subject, admin_body, booking_confirmation_message
      ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'hello@sameerkashmiri.com',
      'enquiries@sameerkashmiri.com',
      'hello@sameerkashmiri.com',
      'SAMEER KASHMIRI TOUR & TRAVELS',
      'Your Kashmir journey enquiry – {reference} | {brand}',
      'Dear {name},\n\nThank you for choosing {brand}! We have received your travel enquiry.\n\nReference number: {reference}\nPackage: {package}\nPreferred dates: {arrival} to {departure}\nTravellers: {travellers}\n\n{confirmation_message}\n\nWarm regards from Kashmir,\nTeam {brand}',
      'New travel enquiry {reference} – {name}',
      'A new enquiry has been submitted.\n\nReference: {reference}\nName: {name}\nPhone: {phone}\nEmail: {email}\nType: {type}\nDestination: {destination}\nPackage: {package}\nDates: {arrival} to {departure}\nTravellers: {travellers} ({adults} adults, {children} children)\nHotel preference: {hotel_category}\nMessage: {message}',
      'Our Kashmir travel specialist will personally review your dates, hotel preferences and transport needs and share a customized quotation with you shortly.'
    );
  }

    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    throw err;
  }
}

export function queryAll<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T[] {
  return getDb().prepare(sql).all(...(params as never[])) as unknown as T[];
}

export function queryOne<T = Record<string, unknown>>(sql: string, ...params: unknown[]): T | undefined {
  return getDb().prepare(sql).get(...(params as never[])) as T | undefined;
}

export function runSql(sql: string, ...params: unknown[]): { lastInsertRowid: number | bigint; changes: number | bigint } {
  return getDb().prepare(sql).run(...(params as never[])) as unknown as { lastInsertRowid: number | bigint; changes: number | bigint };
}

let cachedSettings: Record<string, string> | null = null;
export function invalidateSettingsCache() {
  cachedSettings = null;
}

export function getAllSettings(): Record<string, string> {
  if (cachedSettings) return { ...cachedSettings };
  const rows = queryAll<{ key: string; value: string }>('SELECT key, value FROM website_settings');
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  cachedSettings = map;
  return { ...map };
}

export function setSetting(key: string, value: string) {
  getDb().prepare(`
    INSERT INTO website_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `).run(key, value);
  cachedSettings = null;
}

export function setSettingsBulk(values: Record<string, string>) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO website_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  db.exec('BEGIN');
  try {
    for (const [k, v] of Object.entries(values)) stmt.run(k, String(v));
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  cachedSettings = null;
}

export function logAudit(
  adminId: number | null,
  adminName: string,
  action: string,
  entity: string,
  entityId: string | number = '',
  detail = ''
) {
  try {
    runSql(
      'INSERT INTO audit_logs (admin_id, admin_name, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)',
      adminId,
      adminName,
      action,
      entity,
      String(entityId),
      detail.slice(0, 800)
    );
  } catch (e) {
    console.error('Audit log failed', e);
  }
}

export const PUBLIC_SETTING_KEYS = [
  'site_name', 'tagline', 'logo_url', 'favicon_url', 'brand_primary', 'brand_gold', 'brand_mountain', 'brand_ivory',
  'homepage_heading', 'homepage_description', 'hero_kicker', 'hero_slides', 'contact_phone', 'contact_email',
  'business_address', 'maps_embed_url', 'maps_link', 'business_hours', 'footer_about', 'footer_note', 'whatsapp_country_code',
  'whatsapp_number', 'whatsapp_default_message', 'whatsapp_enabled', 'social_facebook', 'social_instagram',
  'social_youtube', 'social_twitter', 'social_linkedin', 'social_pinterest', 'stats_travellers', 'stats_rating',
  'stats_experience', 'stats_support', 'offer_badge', 'offer_title', 'offer_text', 'offer_note', 'offer_image',
  'intro_heading', 'intro_text', 'cta_title', 'cta_text', 'about_intro', 'about_mission', 'about_vision', 'about_trust',
  'about_commitment', 'about_expertise', 'about_image1', 'about_image2', 'privacy_policy', 'terms_content',
  'transport_intro', 'hotels_intro', 'company_short'
] as const;

export function getPublicSettings(): Record<string, string> {
  const all = getAllSettings();
  const out: Record<string, string> = {};
  for (const k of PUBLIC_SETTING_KEYS) out[k] = all[k] || '';
  return out;
}
