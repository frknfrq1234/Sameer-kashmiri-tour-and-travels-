# Talib Tours and Travels

**Discover Kashmir – Paradise on Earth.**

A complete, live-editable Kashmir tourism platform built with **Next.js 15 (App Router, TypeScript, Tailwind CSS)** and a built-in **SQLite** database (`node:sqlite`). The customer website is dynamically rendered on every request and refreshes settings on focus/API calls, while the **Admin Panel (`/admin`)** updates packages, destinations, hotel cards, transport vehicles, Legends of Kashmir profiles, testimonials, FAQs, blog stories, hero banners, page copy, logos, colours, contact details, WhatsApp buttons and maps **without any code rebuild or GitHub push**.

---

## Make It Live on a Real Public Website URL

GitHub stores your **code**, but GitHub Pages **cannot run** this site. This platform needs a running **Node.js 22 server** plus **persistent storage** for two folders:
1. **SQLite database** (`data/site.db`) — holds all bookings, content edits, users and settings.
2. **Uploaded photos** (`uploads/` — configurable via `UPLOAD_DIR`) — holds photos uploaded from the Media Library.

> **Avoid free serverless hosting (default Vercel / Netlify / free Render) for a live business site:** those hosts wipe local files on restarts/redeploys, so database edits and uploaded photos disappear and the site resets to demo data. Note: GitHub Pages only serves static HTML — you can host the public site there (see below), but the `/admin` backend and `/api` routes need Node.

### Option A — One-Click on Render (Recommended for non-developers, ~5 minutes)

We included a pre-configured **`render.yaml` Blueprint** in this repository (region: **Singapore** for fast loading in Kashmir/India, Node `22.22.0`, persistent SSD disk for database + uploaded photos, auto-generated encryption secrets, demo login box hidden).

1. Click this one-click deploy link (after merging `render.yaml` into `main`):

   **[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/frknfrq1234/talib-s-tour-and-travels)**

2. Sign in to Render with your GitHub account (create a free **Hobby** workspace — `$0/mo` workspace fee) and allow Render to access your repository when asked.
3. On the review screen, Render will ask for **2 values** that only you choose:
   - `ADMIN_EMAIL` — the email address you will type to log in to `/admin`.
   - `ADMIN_INITIAL_PASSWORD` — a strong private password you choose (e.g., 12+ characters with letters, numbers and a symbol). **Write it down!**
4. Click **Deploy Blueprint** / **Apply**. Render builds the site (~3–5 minutes) and gives you a permanent public URL like `https://sameer-kashmiri-travels.onrender.com`.
5. Open `https://<your-site>.onrender.com/admin` and sign in with the email and password you entered. All admin edits, bookings and uploads are saved on the persistent disk at `/var/data` (`DATABASE_PATH=/var/data/site.db`, `UPLOAD_DIR=/var/data/uploads`).

**Honest cost breakdown (verified from render.com/pricing):**
- Render Hobby workspace: **$0/month**
- Web service `0.5c-512mb` (paid compute plan — required by Render to attach persistent disks): **$7/month**
- 1 GB persistent SSD disk: **$0.25/month**
- **Total: ~$7.25/month** (roughly ₹600/month). Free Render web services do **not** allow persistent disks.
- Once live, to point your own domain (e.g. `www.sameerkashmirtravels.com`): in Render → your service → **Settings → Custom Domains**, add your domain and follow Render's DNS record instructions. Then optionally set `NEXT_PUBLIC_SITE_URL=https://www.sameerkashmirtravels.com` in Render **Environment** so `sitemap.xml` and canonical tags use your domain (until then they automatically use Render's `RENDER_EXTERNAL_URL`).

### Option B — Any VPS (Hostinger, DigitalOcean, Contabo, AWS Lightsail) with Docker

If you buy a small VPS (2 GB RAM recommended, ~$5–6/month from most providers):

```bash
# 1. On your VPS with Docker installed, clone the repo and cd into it:
git clone https://github.com/frknfrq1234/talib-s-tour-and-travels.git
cd Sameer-kashmiri-tour-and-travels-

# 2. Create a .env file for Docker Compose (Compose reads .env, not .env.local)
cp .env.example .env
# Edit .env and set real values for:
#   SESSION_SECRET (random 32+ chars)  and  SETTINGS_ENCRYPTION_KEY (random 32+ chars)
#   ADMIN_INITIAL_PASSWORD (strong password) and NEXT_PUBLIC_SITE_URL=https://yourdomain.com

# 3. Build and run with persistent named volumes (skt_data and skt_uploads):
docker compose up -d --build
```

Your site listens on port `3000`. Put Nginx or Caddy in front with your domain and a free Let's Encrypt SSL certificate, and forward to `127.0.0.1:3000`. To update the site later after pulling new commits from GitHub:

```bash
git pull && docker compose up -d --build
```

### Running Manually on a Node 22 Server (no Docker)

- Set `PORT` (or leave unset for default `3000` — `npm run start` runs `next start -H 0.0.0.0 -p ${PORT:-3000}`).
- Set `DATABASE_PATH` and `UPLOAD_DIR` to a folder outside the app directory (e.g. `/var/www/skt-data/site.db` and `/var/www/skt-data/uploads`) so `git pull` never touches live data.
- Run `npm ci --include=dev && npm run build` and start with a process manager such as `pm2 start npm --name skt -- run start`.

---

## Publishing the Public Website on GitHub Pages

This repository is published live on GitHub Pages at **https://frknfrq1234.github.io/talib-s-tour-and-travels/**.

How publishing works:
- `.github/workflows/pages.yml` runs on every push to `main` (and on manual `workflow_dispatch`), builds the static public site with `scripts/build-github-pages.mjs`, and commits the contents of `pages-out/` to the root of the **`gh-pages`** branch (no force-push needed).
- GitHub Pages uses **`gh-pages` branch → `/` (root)** as its source (`build_type: legacy`, with `.nojekyll` so folders like `_next` are served directly). On public repositories, GitHub automatically turns Pages ON the first time a `gh-pages` branch is pushed — no manual `Settings → Pages` click required.
- To publish manually from a local machine instead:

```bash
node scripts/build-github-pages.mjs /Sameer-kashmiri-tour-and-travels-
# Static HTML/CSS/JS + images are written to ./pages-out — push its contents (including .nojekyll) to branch `gh-pages`.
```

- GitHub Pages serves static files only, so the GitHub Pages build serves the **complete public customer website** (Home, 16 Destinations + detail pages, 16 Packages + detail pages with itineraries, Hotels `(Sample Listing)`, Transportation with MPV, Legends of Kashmir with sources and verbatim AI disclaimers, About, Contact, Booking, 10 Blog articles + detail pages, Privacy & Terms, `sitemap.xml`, `robots.txt`).
- On GitHub Pages, Booking & Contact enquiries open **WhatsApp** with all trip details pre-filled (or an email `mailto:` link) with a clear, honest note on screen — no fake database record or reference number.
- The server-backed database admin dashboard (`/admin`) and `/api` routes are intentionally **not** included in the GitHub Pages build because static hosts cannot run Node.js or SQLite. To run `/admin` online, deploy this same repository to a Node host using `render.yaml` or `docker-compose.yml` (see below).

## Quick Start

### Requirements
- **Node.js 22.5+** (built and tested on Node 22.22 — `node:sqlite` is built into Node 22, so no native C++ compilation is required)
- npm 10+

### Install, Build & Run

```bash
npm install

# 1. Create your local environment file (copy .env.example to .env.local)
cp .env.example .env.local
# Edit SESSION_SECRET and ADMIN_INITIAL_PASSWORD in .env.local if deploying publicly.

# 2. Build production bundle
npm run build

# 3. Start production server on 0.0.0.0:3000
npm run start
```

Or run the development server (auto-reload on code edits):

```bash
npm run dev
```

### Default Database & Automatic Seeding
- By default, the SQLite database is created at **`data/site.db`** (with WAL mode enabled and foreign keys enforced).
- On first connection, if the database has never been seeded, it automatically seeds:
  - **16** destinations across Central, North and South Kashmir (`/destinations`)
  - **16** tour packages spanning the **exact 8** official categories (`/packages`)
  - **10** vehicles including MPV, Sedan, SUV, Innova, Tempo Traveller and Luxury categories (`/transportation`)
  - **10** hotel & houseboat reference cards ending in `(Sample Listing)` (`/hotels`)
  - **10** real, sourced Kashmiri legends (`/legends-of-kashmir`)
  - **10** in-depth blog stories with tips, sections and FAQs (`/blog`)
  - **6** testimonials, **10** FAQs, and **~57** editable site settings
  - **1** initial `SUPER_ADMIN` account and initial admin user records only if the table is empty
- Deleting `data/site.db` while the server is stopped causes a fresh database to be created and seeded on the next start. Your `.env.local` `DATABASE_PATH` variable overrides the file location.

---

## Environment Variables (`.env.local`)

Never commit real `.env.local` credentials to public repositories (`.gitignore` already ignores `.env*` except `.env.example`).

| Variable | Default | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | auto fallback (insecure) | **Secret used to HMAC-sign admin session cookies.** Set a long random string (32+ characters) in production! Generate via `openssl rand -hex 32`. |
| `SETTINGS_ENCRYPTION_KEY` | derived from `SESSION_SECRET` | Encrypts saved SMTP passwords in the database (AES-256-GCM). Keep stable so saved SMTP passwords can be decrypted. |
| `DATABASE_PATH` | `./data/site.db` | Optional absolute path to the SQLite database file (great for persistent volumes on cloud hosts). |
| `NEXT_PUBLIC_SITE_URL` | `https://www.sameerkashmirtravels.com` | Canonical base URL for SEO `<link rel="canonical">`, JSON-LD structured data, OpenGraph and `/sitemap.xml` (set to your real domain, e.g. `https://sameerkashmirtravels.com`). |
| `ADMIN_DEMO_MODE` | `false` (recommended in prod) | When set to `'true'`, shows the demo credentials hint box on `/admin/login`. **Set `ADMIN_DEMO_MODE=false` in production** to hide it (login API always works normally regardless of this flag). |
| `ADMIN_EMAIL` | `admin@sameerkashmiri.com` | Optional email of the initial `SUPER_ADMIN` created on first seed of a new database. |
| `ADMIN_INITIAL_PASSWORD` | Seeded initial password | Password hashed for the initial `SUPER_ADMIN` **only when first creating a brand new empty database**. Changing it later in `.env` does not overwrite an already-seeded database (change it in **Admin → Change My Password**). |


### SMTP Variables (Optional — can also be configured inside the Admin Panel)
You can set SMTP either in **Admin → Email & SMTP** (stored encrypted in `email_settings` table) or via environment variables:
- `SMTP_HOST`, `SMTP_PORT` (e.g. `587`, or `465` with SSL)
- `SMTP_SECURE` (`true` for port 465 SSL, `false` otherwise)
- `SMTP_USER`, `SMTP_PASS` (app password recommended for Gmail)
- `SMTP_FROM` (default From address if settings row is blank — sender name and notification inbox are edited in Admin → Email & SMTP)

**Important honest behaviour:**
- Bookings and contact messages are **always saved to SQLite first** with a unique reference number (`SKT-YYYY-XXXXXX`), regardless of whether SMTP is configured.
- If SMTP is **not configured**, the admin Test Email button clearly shows an on-screen **preview** banner and explicitly tells you **no email was sent** — it never fakes delivery.
- When SMTP IS configured, Test Email runs a real SMTP verification and sends a real message, returning the exact success or failure message from Nodemailer.

---

## Admin Panel (`/admin`)

- URL: `http://localhost:3000/admin` (redirects to `/admin/login` when not signed in)
- Initial seeded credentials (if `.env` not changed before first seed):
  - **Email:** `admin@sameerkashmiri.com`
  - **Password:** Seeded initial password (`SameerAdmin@2026` by default — change it immediately in production!)
- The admin panel never appears in search engines (`robots` noindex/nofollow, `X-Robots-Tag` header, `Cache-Control: private, no-store`).
- `/admin` and `/api/admin/*` are excluded from visitor tracking (`/api/track` and the client beacon skip them).
- Visitors on customer pages never see links or text pointing to `/admin`.

### Permission Matrix

Three roles exist: **`SUPER_ADMIN`**, **`MANAGER`**, **`EDITOR`** (`lib/permissions.ts`).

| Capability / Permission | `SUPER_ADMIN` | `MANAGER` | `EDITOR` |
| --- | :---: | :---: | :---: |
| `dashboard:view` — Dashboard overview & visitor chart | ✅ | ✅ | ✅ |
| `bookings:read` — View bookings & contact messages | ✅ | ✅ | ❌ |
| `bookings:write` — Change booking status & private internal notes | ✅ | ✅ | ❌ |
| `bookings:export` — Export CSV / JSON of bookings | ✅ | ✅ | ❌ |
| `bookings:delete` — Delete bookings | ✅ | ❌ | ❌ |
| `catalog:read` — View packages, destinations, hotels, vehicles in admin | ✅ | ✅ | ✅ |
| `catalog:write` — Create/edit packages, destinations, hotels, vehicles | ✅ | ✅ | ✅ |
| `catalog:delete` — Delete packages, destinations, hotels, vehicles | ✅ | ✅ | ❌ |
| `media:write` — Upload & edit media details, use MediaPicker | ✅ | ✅ | ✅ |
| `media:delete` — Delete photos from Media Library | ✅ | ✅ | ❌ |
| `content:write` — Page copy, hero banners, legends, testimonials, FAQs, blog | ✅ | ✅ | ✅ |
| `settings:read` / `settings:write` — Branding, logo, colours, WhatsApp number, contact info, socials, Google Maps | ✅ | ❌ | ❌ |
| `email:manage` — SMTP settings, templates, honest test email | ✅ | ❌ | ❌ |
| `users:manage` — Add/edit/deactivate admins & reset passwords | ✅ | ❌ | ❌ |
| `github:manage` — Developer & Backup tab, full DB `.sqlite` download, audit logs | ✅ | ❌ | ❌ |
| `security:own` — Change own password | ✅ | ✅ | ✅ |

Additional protections enforced server-side on every `/api/admin/*` request (`requireApiPermission` / `requireAnyPermission` in `lib/auth.ts` plus role checks in CRUD factory `lib/admin-crud.ts`):
- Session tokens are HMAC-signed, `httpOnly`, `sameSite: lax` cookies and checked against hashed tokens in `admin_sessions`.
- Mutating API requests are protected against cross-origin requests (`isSameOrigin` -> `403`).
- Middleware guards `/admin` and `/api/admin/*` (except `/admin/login` and `/api/admin/auth/login`) and also checks session cookie format.
- Login endpoint has per-IP rate limiting (`lib/rate-limit.ts`), constant-work password verification (`scrypt`), and audit logging.
- Editors never receive `whatsapp_number`, `brand_primary` or other non-content settings in `GET /api/admin/settings` responses, and receive `403` if attempting to save them.
- Users management blocks deactivating yourself and blocks removing/demoting the last active `SUPER_ADMIN`. Password hashes are never returned by any API.

### Bookings, Internal Notes & Exports
- Tour enquiries, package enquiries, hotel/vehicle enquiries and contact messages are stored in `bookings` with statuses **New, Pending, Confirmed, Completed, Cancelled** (and `enquiry_type` distinguishing tour/booking vs contact).
- `internal_notes` (private notes added by staff) are stored in the database and only returned to roles with `bookings:read`. They are **never** sent to public pages or public APIs.
- CSV export adds a leading `'` apostrophe guard to any cell starting with `=`, `+`, `-` or `@` to prevent spreadsheet formula injection, and includes UTF-8 BOM so Excel displays characters cleanly.

---

## Media Uploads Architecture (`uploads/` storage + `/api/media-file/` delivery)

Uploaded images do **not** get written into `.next` or `public/` (which get wiped on deploys/rebuilds). Instead:

1. Admin uploads an image (`jpg`, `jpeg`, `png`, `webp` or `gif` — **SVG is rejected** for XSS safety) through **Media Library** or any **MediaPicker** modal.
2. Server verifies file size (**≤ 8 MB**) and binary **magic-byte signature** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF...WEBP`, GIF `GIF87a`/`GIF89a` — spoofed extensions are rejected).
3. **Sharp** reads the real image buffer (strips embedded metadata/scripts), auto-rotates by EXIF orientation, resizes to fit inside `2200×2200` without upscaling, and encodes to **WebP quality 86**.
4. File is saved to root **`uploads/<32-random-hex>.webp`** (`crypto.randomBytes(16)` — unguessable names, zero path traversal).
5. Database row in `media` records **`url = '/api/media-file/<hex>.webp'`**. The dedicated public route **`app/api/media-file/[name]/route.ts`** serves that exact file from `<process.cwd()>/uploads/` at runtime with `image/webp` MIME and long-lived caching (`Cache-Control: public, max-age=31536000, immutable`) — so **newly uploaded photos render immediately on the live site with zero code rebuilds**! (An alias `/uploads/<hex>.webp` also serves the same files.)
6. **Deleting media safely:**
   - A `media:delete` role can choose **“Remove from Library Only”** (removes the library entry without breaking pages still showing that photo).
   - Choosing full **Delete** checks if the photo URL is referenced in settings, packages or destinations; if in use, it returns `409 Conflict` with an explanation rather than breaking images.
   - Physical file deletion from disk happens **only** for records created by upload (`source = 'upload'`) whose URL matches `/api/media-file/<32hex>.webp` (or `/uploads/<32hex>.webp`), and only inside the `uploads/` directory. Curated photos in `/images/...` inside `public/` are **never** deleted from disk.

## Git Push Policy (Disabled on Purpose)

The **Developer & Backup** tab shows a **read-only** branch name, commit SHA and commit date via `execFileSync('git', [...])` (no shell interpolation). The “Push to GitHub” button is intentionally **disabled**:
- Live business edits (bookings, prices, page copy, hero banners, WhatsApp settings) live in **SQLite**, not in source code.
- Pushing code from a running production server can overwrite custom code or leak secrets. Make code changes locally and deploy via your normal CI/Git workflow.
- Use **Download Full Database Backup (.sqlite)** in that tab to download a consistent snapshot created via SQLite `VACUUM INTO` after a `PRAGMA wal_checkpoint(TRUNCATE)`.

---

## Editable Sample Placeholders (Not Real Final Business Data)

For safe demonstration, fresh installs come pre-seeded with clearly marked **sample placeholders** that you can edit in **Admin → Contact & WhatsApp** (and which reflect instantly everywhere on the site):

- Phone number: **`+91 99999 00000`** (placeholder)
- Public email address: **`talibstourtravels@gmail.com`** (public contact email shown across the site; editable in Admin)
- WhatsApp country code / number: **`91`** / **`9999900000`** (placeholder)
- Business address: **Boulevard Road, Dal Lake Area, Srinagar, Jammu & Kashmir 190001, India** (sample address)
- 10 hotel/houseboat cards on `/hotels` end with **`(Sample Listing)`** and have a clear sample-listings transparency note explaining indicative rates.

> **Policy on contacts:** Every customer-facing phone number, email, address, WhatsApp link, Google Maps embed (`mapsEmbedUrl`) and social link is read from `website_settings` (`getPublicSettings()`). The customer pages never hardcode these values. When `whatsapp_enabled` is set to `false`, **every** WhatsApp link, button and icon vanishes from the public website immediately (`whatsappUrl()` returns `''`).

---

## Public Pages Map

| Route | Highlights |
| --- | --- |
| `/` | Full-bleed slideshow hero (settings-driven slides), 8 package categories, featured destinations, popular packages, stats, offer banner, testimonials, FAQs, custom CTA |
| `/destinations`, `/destination/[slug]` | 16 Kashmir destinations (Central, North, South filters, search & sort), detail page with facts, lightbox gallery, related packages & `/booking?destination=…` |
| `/packages`, `/package/[slug]` | Exact 8 `PACKAGE_CATEGORIES` filter chips (deep-linkable via `?category=…`), budget/duration/search filters; detail page with itinerary timeline, inclusions/exclusions, hotel, transport, meals, terms, sticky price box & JSON-LD |
| `/transportation` | Vehicles incl **MPV** chip, Sedan, SUV, Innova, Tempo Traveller, Luxury; settings `transportIntro`; enquiry links to booking form |
| `/hotels` | Settings `hotelsIntro`, category/location filters, facilities, star ratings & indicative prices, transparent sample-listing note |
| `/legends-of-kashmir` | Exact title **Legends of Kashmir**, 10 sourced real historical figures in DB order with `notesOnSources` nuance, external source links, `aspect-[4/5] object-cover object-top` portraits, verbatim AI-portrait disclaimer on intro and EVERY card |
| `/about` | Settings `aboutIntro`, `aboutMission`, `aboutVision`, `aboutTrust`, `aboutCommitment`, `aboutExpertise`, `aboutImage1`, `aboutImage2` |
| `/contact` | Settings-driven contacts, socials, `mapsLink` link and `<iframe>` (rendered **only** if `mapsEmbedUrl` includes `google.com/maps`), `BookingForm` in contact mode |
| `/booking` | `BookingForm` pre-filled from query params (`packageId`, `package`, `destination`, `hotel`, `hotelCategory`, `vehicle`, `enquiryType`, `special`) |
| `/blog`, `/blog/[slug]` | 10 stories with cover, intro, sections (`heading`, `paragraphs`, optional image), `tips`, `faqs`, `tags` |
| `/privacy-policy`, `/terms-and-conditions` | Settings-driven `privacyPolicy` & `termsContent` (safe Markdown-lite rendering — never raw HTML injection) |
| `/robots.txt`, `/sitemap.xml` | Dynamically generated with enabled packages, destinations and blog posts (never includes `/admin`) |
