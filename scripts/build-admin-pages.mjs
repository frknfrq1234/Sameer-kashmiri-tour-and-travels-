#!/usr/bin/env node
/**
 * Builds the standalone Admin Panel for GitHub Pages into <outDir>/admin:
 *   - index.html  (emerald/gold/ivory shell + inline styles + Supabase public config + seed JSON)
 *   - app.js      (compiled from scripts/pages-admin/src/*.ts with local TypeScript compiler)
 *
 * Public config (`url` + `anonKey`) comes ONLY from committed pages-supabase.json.
 * Never place service_role keys or admin passwords in this bundle.
 *
 * Usage:
 *   node scripts/build-admin-pages.mjs [PAGES_OUT_DIR] [BASE_PATH]
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const pagesOut = path.resolve(ROOT, process.argv[2] || 'pages-out');
const defaultBase = process.env.GITHUB_REPOSITORY ? '/' + String(process.env.GITHUB_REPOSITORY).split('/').pop() : '/talib-s-tour-and-travels';
const baseRaw = String(process.argv[3] || process.env.BASE_PATH || defaultBase).trim();
const BASE_PATH = ('/' + baseRaw.replace(/^\/+|\/+$/g, '')).replace(/^\/$/, '');
const origin = (process.env.SITE_ORIGIN || 'https://frknfrq1234.github.io').replace(/\/+$/, '');
const siteUrl = `${origin}${BASE_PATH}`;

const cfgPath = path.join(ROOT, 'pages-supabase.json');
const cfg = fs.existsSync(cfgPath) ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const url = String(cfg.url || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const anonKey = String(cfg.anonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

const srcDir = path.join(ROOT, 'scripts', 'pages-admin', 'src');
const parts = fs.readdirSync(srcDir)
  .filter((f) => f.endsWith('.ts'))
  .sort();

if (!parts.length) throw new Error('No TypeScript source files found in scripts/pages-admin/src');
const combined = parts.map((p) => fs.readFileSync(path.join(srcDir, p), 'utf8')).join('\n\n');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'skt-admin-build-'));
try {
  const tsFile = path.join(tmp, 'app.ts');
  fs.writeFileSync(tsFile, combined, 'utf8');
  const outTmp = path.join(tmp, 'out');
  const tscBin = path.join(ROOT, 'node_modules', 'typescript', 'bin', 'tsc');
  execFileSync(process.execPath, [
    tscBin, tsFile,
    '--outDir', outTmp,
    '--target', 'ES2020',
    '--module', 'none',
    '--lib', 'ES2020,DOM',
    '--skipLibCheck'
  ], { cwd: ROOT, stdio: 'inherit' });

  const compiledPath = path.join(outTmp, 'app.js');
  if (!fs.existsSync(compiledPath)) throw new Error('Admin JS compilation did not produce app.js');
  const appJs = fs.readFileSync(compiledPath, 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'scripts', 'pages-admin', 'styles.css'), 'utf8');
  const seedPath = path.join(ROOT, 'scripts', 'pages-admin', 'seed-content.json');
  const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));

  // Never allow literal `</script>` inside inline JSON
  const safeJson = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

  const publicCfg = { url, anonKey, basePath: BASE_PATH, siteUrl };
  const adminDir = path.join(pagesOut, 'admin');
  fs.mkdirSync(adminDir, { recursive: true });
  fs.writeFileSync(path.join(adminDir, 'app.js'), appJs, 'utf8');
  const appJsHash = crypto.createHash('sha256').update(appJs).digest('hex').slice(0, 12);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <meta name="robots" content="noindex, nofollow, noarchive"/>
  <meta name="theme-color" content="#0E3B2E"/>
  <title>Admin Panel — Talib Tours and Travels</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#0E3B2E"/><path d="M12 45 L24 24 L31 35 L38 19 L53 45 Z" fill="#F7F5EF"/><circle cx="47" cy="16" r="4" fill="#C99A3B"/></svg>')}"/>
  <style>${css}</style>
</head>
<body>
  <div class="boot-screen" style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0E3B2E;color:#F7F5EF;font-family:system-ui,sans-serif">
    <div style="text-align:center">
      <h1 style="color:#F7F5EF;font-size:22px;margin-bottom:8px">Talib Tours and Travels — Admin Panel</h1>
      <p style="margin:0;opacity:0.85">Opening your secure dashboard…</p>
    </div>
  </div>
  <noscript><p style="padding:32px;text-align:center;font-family:sans-serif;color:#0E3B2E;background:#F7F5EF">Please enable JavaScript to open the Admin Panel. Only authorized admins can sign in.</p></noscript>
  <script>
    window.__SKT_CONFIG__ = ${safeJson(publicCfg)};
    window.__SKT_SEED__ = ${safeJson(seed)};
  </script>
  <script src="${BASE_PATH}/admin/app.js?v=${appJsHash}" defer></script>
</body>
</html>`;
  fs.writeFileSync(path.join(adminDir, 'index.html'), html, 'utf8');
  console.log(`Built Admin Panel → ${adminDir} (app.js ${(Buffer.byteLength(appJs) / 1024).toFixed(1)} KB, Supabase ${url ? 'CONFIGURED' : 'unconfigured (friendly pending notice)'})`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
