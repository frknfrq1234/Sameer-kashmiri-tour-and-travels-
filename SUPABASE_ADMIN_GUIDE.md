# Free Online Admin Panel — GitHub Pages + Supabase (₹0 / $0 per month)

**Admin URL (once connected & merged to `main`):**
`https://frknfrq1234.github.io/Sameer-kashmiri-tour-and-travels-/admin/`

**Public website URL:**
`https://frknfrq1234.github.io/Sameer-kashmiri-tour-and-travels-/`

This dashboard is 100% separate from the local full-stack Next.js `/admin` app (`app/admin/`, `/api/admin/*` and SQLite `data/site.db` keep working untouched for local use).

---

## What you get

- **Real Supabase email + password login** (you choose your own password — no demo password is baked into the public site).
- **Overview** — live counts of packages, destinations, hotels, vehicles, testimonials, FAQs, blog posts and new enquiries, plus one-click shortcuts.
- **Enquiries inbox (private)** — booking & contact enquiries saved to `skt_enquiries`. Only logged-in admins in `skt_admins` can read them (enforced by Postgres Row Level Security — never in public GitHub files).
  - Filter by **New / Contacted / Confirmed / Completed / Cancelled**, one-click status update, direct **WhatsApp reply** and **Call** buttons, private notes, auto-refresh every 20 seconds.
- **CRUD tabs** for **Packages** (price, discount/old price, multi-photo gallery, day-by-day itinerary, inclusions/exclusions, featured & visible/hide toggles), **Destinations**, **Hotels** (always labelled `(Sample Listing)`), **Vehicles/Transport**, **Testimonials**, **FAQs**, and **Blog Posts** (title, slug, category, cover photo, summary, intro, article sections with optional photos, tips, article Q&A, tags, publish date, read time, featured/hide toggles).
- **Site Settings** — Contact phone, WhatsApp number & email, homepage heading & slideshow photos, logo & brand colours, offer banner, stats and footer/social links.
- **Photo uploads to Supabase Storage** in public bucket `skt-media` (anyone can view images on the site; only admins can upload/delete) — auto-compressed in the browser to WebP/JPEG so photos load fast. You can also paste image URLs directly.
- **Security & Backup** — change your password, download a `.json` backup of all site content or restore from a backup file. Forgot-password screen explains honestly that free Supabase projects may not deliver reset emails and gives instant dashboard reset steps.
- **Live website updates without GitHub rebuilds** — static GitHub Pages site polls `skt_content` on page load, tab focus and every ~15 seconds. Brand colours, phone/WhatsApp links, hero slides, packages, destinations, hotels, vehicles, homepage testimonials, homepage FAQs and blog posts all update live. Items hidden (`enabled` off) disappear from lists and show a friendly unavailable notice on detail links rather than crashing. On network errors or missing config, the static bundled content stays on screen.
- **Brand-new slugs work without rebuilds** — newly added packages, destinations and blog posts link to `/package/view/?slug=...`, `/destination/view/?slug=...` and `/blog/view/?slug=...` (pre-built static pages that load the live item from Supabase).
- **Legends of Kashmir stays fixed** — never editable from the live overlay, always the exact 10 historical figures and verbatim AI-portrait disclaimer.

---

## One-time setup (about 5 minutes)

### Step 1 — Create your free Supabase project
1. Go to **https://supabase.com** and click **Start your project** → sign in with your **GitHub** account (free — no credit card needed).
2. Click **New project**, name it e.g. `sameer-kashmiri-website`, set a database password (save it in a password manager — the app never needs it).
3. Choose region **Mumbai (South Asia)** (or **Singapore**) for fastest loading in India, and click **Create new project**. Wait ~1 minute for it to finish provisioning.

### Step 2 — Create your admin login
1. In Supabase, open **Authentication → Users** in the left menu.
2. Click **Add user → Create new user**.
3. Enter your real admin **Email** and a strong **Password** (write them down — you will use them to sign in at `/admin/`).
4. Keep **Auto Confirm User** **checked** (important — this lets you log in immediately without setting up email SMTP!). Click **Create user**.

### Step 3 — Run the setup SQL (tables, security rules, photo bucket & admin rights)
1. Open **SQL Editor → New query** in Supabase.
2. Copy the **entire contents** of [`supabase/pages-github-admin.sql`](./supabase/pages-github-admin.sql) and paste them into the SQL Editor.
3. Click **Run**. It creates only `skt_`-prefixed tables/functions and the `skt-media` bucket — it touches nothing outside that prefix. It is safe to re-run: it never deletes or overwrites existing content or admins, and the first user in `auth.users` is automatically registered in `skt_admins` (works whether you ran SQL before or after creating the user).

### Step 4 — (Recommended extra lock) Turn off public sign-ups
In Supabase, go to **Authentication → Sign In / Providers** (under the Email provider settings) and turn **OFF "Allow new users to sign up"** (sometimes labelled `Allow new users to sign up`). You already created your admin user, so your login still works — strangers can no longer register accounts on your project. (Even without this, `skt_admins` + RLS already blocks anyone not on the admin list.)

### Step 5 — Send ONLY these 2 public values to connect it
In Supabase open **Project Settings (gear icon) → API Keys** (or **Data API / API**):
- **Project URL** — looks like `https://abcdefghijklmnop.supabase.co`
- **Publishable key** (`sb_publishable_...`) **or legacy `anon public` key** (`eyJhbGciOi...`) — both are safe public keys designed for browsers.

Put them into `pages-supabase.json` at the repo root:
```json
{
  "url": "https://YOUR-PROJECT-REF.supabase.co",
  "anonKey": "YOUR_PUBLISHABLE_OR_ANON_KEY"
}
```
Merge to `main` → `.github/workflows/pages.yml` builds and publishes both the public site and `/admin/` automatically.

**Never paste or commit the `service_role` / `sb_secret_` secret key or your database password anywhere.**

On your very first login at `/admin/`, the dashboard automatically pre-seeds `skt_content` (`id = 1`) from `scripts/pages-admin/seed-content.json` — which was exported directly from your real site database (`data/site.db`) with all 16 packages, 16 destinations, 10 sample hotels, 10 vehicles and site settings. Nothing is lost on re-running SQL (`on conflict do nothing` / only seeds when `skt_content` row is missing).

---

## Keep-alive ($0 plan pause protection)
Supabase free projects pause after ~7 days without activity. `.github/workflows/supabase-keepalive.yml` runs a tiny public read against `skt_content` **every 3 days** (using the public key in `pages-supabase.json`) plus `workflow_dispatch` so you can run it manually. Until `url` is filled in `pages-supabase.json`, it exits cleanly with a skip message.

## Local development notes
- `scripts/build-github-pages.mjs` builds static public pages into `pages-out/` **and** runs `scripts/build-admin-pages.mjs` (compiles `scripts/pages-admin/src/*.ts` with local `tsc` — no extra npm dependencies, no external CDN scripts). It also reads `pages-supabase.json` and sets `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the static Next build so `HAS_PAGES_LIVE` (`NEXT_PUBLIC_STATIC_SITE === 'true'`) is active only on Pages.
- `scripts/generate-pages-seed.mjs` regenerates `scripts/pages-admin/seed-content.json` from local `data/site.db` using the exact `lib/queries.ts` mappers (local dev only — `data/` is gitignored).
- Local full-stack Next (`next dev` / `next start`) keeps `HAS_PAGES_LIVE === false`, uses local SQLite, local `uploads/` and local `/admin` unchanged.
