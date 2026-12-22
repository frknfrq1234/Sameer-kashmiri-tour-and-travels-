#!/usr/bin/env node
/**
 * Exports the current public content (settings, packages, destinations, vehicles, hotels,
 * testimonials, faqs, blogPosts — excluding fixed Legends personalities) using the exact
 * mappers in lib/queries.ts into scripts/pages-admin/seed-content.json.
 * Used by scripts/build-github-pages.mjs for first-time setup of the Supabase Pages admin.
 * Compiles to a temporary folder so `node:sqlite` stays native.
 */
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'sk-seed-build-'));
const tscBin = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');

try {
  execFileSync(process.execPath, [
    tscBin,
    'lib/queries.ts', 'lib/db.ts', 'lib/seed.ts', 'lib/seed-packages.ts', 'lib/seed-blog.ts',
    'lib/seed-destinations.ts', 'lib/seed-others.ts', 'lib/seed-personalities.ts',
    'lib/crypto.ts', 'lib/site-utils.ts', 'lib/validation.ts', 'lib/permissions.ts',
    '--outDir', TMP, '--module', 'commonjs', '--target', 'es2022', '--esModuleInterop',
    '--skipLibCheck', '--resolveJsonModule', '--moduleResolution', 'node', '--jsx', 'react-jsx'
  ], { cwd: ROOT, stdio: 'inherit' });

  process.env.DATABASE_PATH = process.env.SEED_DB_PATH || path.join(ROOT, 'data', 'site.db');
  process.env.ADMIN_DEMO_MODE = 'true';
  fs.symlinkSync(path.join(ROOT, 'node_modules'), path.join(TMP, 'node_modules'), 'junction');
  const require = createRequire(path.join(TMP, 'package.json'));
  const findJs = (name) => {
    const entries = fs.readdirSync(TMP, { recursive: true });
    const hit = entries.find((e) => String(e).endsWith(name));
    if (!hit) throw new Error('Compiled file not found: ' + name);
    return path.join(TMP, String(hit));
  };
  const q = require(findJs('queries.js'));
  const { queryAll } = require(findJs('db.js'));

  const settings = q.getPublicSettings();
  const packages = queryAll('SELECT * FROM tour_packages ORDER BY featured DESC, id ASC').map(q.mapPackage);
  const destinations = queryAll('SELECT * FROM destinations ORDER BY sort_order ASC, id ASC').map(q.mapDestination);
  const vehicles = queryAll('SELECT * FROM vehicles ORDER BY sort_order ASC, id ASC').map(q.mapVehicle);
  const hotels = queryAll('SELECT * FROM hotels ORDER BY featured DESC, price_per_night ASC, id ASC').map(q.mapHotel);
  const testimonials = queryAll('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC').map(q.mapTestimonial);
  const faqs = queryAll('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').map(q.mapFaq);
  const blogPosts = queryAll('SELECT * FROM blog_posts ORDER BY published_date DESC, id DESC').map(q.mapBlogPost);

  const data = { settings, packages, destinations, vehicles, hotels, testimonials, faqs, blogPosts };
  const out = path.join(ROOT, 'scripts', 'pages-admin', 'seed-content.json');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`Wrote ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} KB) — packages=${packages.length}, destinations=${destinations.length}, hotels=${hotels.length}, vehicles=${vehicles.length}, testimonials=${testimonials.length}, faqs=${faqs.length}, blogPosts=${blogPosts.length}`);
} finally {
  fs.rmSync(TMP, { recursive: true, force: true });
}
