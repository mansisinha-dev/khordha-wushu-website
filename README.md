# Khurda District Wushu Association (`khordha-wushu-website`)

Public information portal for **Khurda District Wushu Association**, affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI).

> **Current Milestone:** Visitor Portal & Full-Stack Admin CMS (`#/admin/*` with `HttpOnly` cookie sessions, 3-part `page.section.action` RBAC, 19 MongoDB-backed CMS sections, Gmail SMTP OTP flows, Cloudinary media uploads, Visitor Inbox, and Audit Log).

---

## 1. Architecture Overview

The repository uses a clean **Client → Server → Database** separation:

- **`client/`** (React 19 + Vite, `http://localhost:5173`): Public-facing SPA with lazy-loaded subpages, modular CSS design system (Light & Dark modes honoring `prefers-color-scheme` and `prefers-reduced-motion`), async `services/` adapters, and `sample: true` seeded placeholders.
- **`server/`** (Express 5 + Mongoose, `http://localhost:4000`): REST API backend holding database secrets in `server/.env`, configured with CORS (`CLIENT_URL`) and `100kb` JSON body limits, and exposing `GET /api/health` (`{"status":"ok","db":"connected"}`). React **never** connects directly to MongoDB.

---

## 2. Folder & File Structure

```text
khordha-wushu-website/
├── AGENTS.md                       # Canonical agent & contributor SOP rules
├── .agents/
│   └── rules/
│       └── project-rules.md        # Pointer to root AGENTS.md
├── .github/
│   ├── pull_request_template.md    # Standard PR checklist (phone/desktop, light/dark)
│   └── workflows/
│       └── ci.yml                  # GitHub Actions CI running `npm run ci`
├── .gitignore                      # Excludes node_modules/, dist/, .env, .env.local
├── package.json                    # Root CI orchestration (`npm run ci`)
├── scripts/
│   ├── check-file-size.mjs         # Enforces <= 400 lines per source/CSS file
│   └── check-security.mjs          # Enforces no unsafe HTML APIs and data boundary
├── docs/
│   ├── API_VALIDATION_PLAN.md      # Express middleware, rate limits, permissions & Zod limits
│   ├── CONFLICTS_LOG.md            # Open & resolved content/design confirmations
│   ├── IMAGE_PLACEHOLDERS.md       # Asset inventory & confirmation status
│   └── requirements/               # Finalized Data Fields & Permissions (.md + .pdf)
├── README.md                       # Project architecture, conventions, and setup guide
├── client/
│   ├── index.html                  # App entry HTML + safe theme/color-scheme bootstrap
│   ├── README.md                   # Pointer to root documentation
│   ├── package.json                # React 19, Vite, Vitest, oxlint, prettier scripts
│   ├── .oxlintrc.json              # Linter configuration
│   ├── .prettierignore             # Prettier exclusions
│   ├── vite.config.js              # Vite configuration
│   ├── public/assets/              # Lightweight favicon.png, logos & Wushu .webp media
│   ├── tests/                      # Client `node:test` suites + Vitest/RTL component specs
│   └── src/
│       ├── main.jsx                # React root mount wrapped in `HashRouter`
│       ├── index.css               # Modular stylesheet imports
│       ├── App.jsx                 # `react-router-dom` routes, lazy subpages, theme & shell
│       ├── config/                 # Static shell chrome (`siteShell.js`) & CMS module UI labels
│       ├── hooks/
│       │   ├── useAsyncData.js     # Async loading / error / retry state hook
│       │   ├── useDocumentTitle.js # Dynamic per-route title & meta sync via siteService
│       │   └── usePageContent.js   # Memoized pageContent loader hook
│       ├── services/               # Cached async `/api` adapters (`publicCmsCache`, `adminApi`, etc.)
│       ├── utils/                  # `dates.js`, `gridClass.js`, `safeUrl.js`, `storage.js`, etc.
│       ├── data/
│       │   └── pageContent.js      # Static visitor UI labels & section copy
│       ├── styles/                 # Modular CSS sheets (tokens.css for color tokens)
│       └── components/
│           ├── admin/              # Staff/Platform Admin CMS workspace (`#/admin/*`)
│           ├── common/             # Shared UI (PageHero, SectionBackground, SectionHead, SiteImage, cards)
│           ├── layout/             # App shell (Navbar, PartnerStrip, Footer, Modal, modals/)
│           ├── home/               # Visitors' Landing Page sections
│           └── pages/              # Lazy-loaded visitor subpages (About .. Contact + NotFound)
└── server/
    ├── .env.example                # Safe environment variable template
    ├── package.json                # Express server scripts (`start`, `dev`, `seed:admin`, `reset:admin`, `test`)
    ├── tests/                      # Express `node:test` suites (`auth`, `users`, `roles`, `cmsRoutes`, `health`, `security`)
    └── src/
        ├── app.js                  # Express app, Helmet, CORS, `requestLogger`, trust proxy & routes
        ├── index.js                # Database connection, seeding & HTTP server startup
        ├── config/                 # `env.js` (Zod-validated runtime config) & `db.js`
        ├── constants/              # Canonical 3-part `page.section.action` permission catalog
        ├── controllers/            # Thin HTTP request/response handlers (`auth`, `users`, `roles`, `cms`, `messages`, `audit`, `media`)
        ├── middleware/             # `requireAuth` (sessionVersion + temp password), RBAC, rate limits & error handlers
        ├── models/                 # Mongoose schemas (`User`, `Role`, `CmsRecord`, `VisitorMessage`, `AuditLog`, `SeedMeta`)
        ├── routes/                 # `/api/health`, `/api/auth`, `/api/users`, `/api/roles`, `/api/cms`, `/api/messages`, `/api/audit`, `/api/media`
        ├── seed/                   # First Platform Admin & default roles/content seeders
        ├── services/               # Business logic, Mongoose store adapters & audit log writer
        ├── utils/                  # Structured `logger`, cookies, password scrypt, HMAC tokens, OTP helpers & mailer
        └── validation/             # Zod schemas (`authSchemas`, `cmsSchemas`, `cmsSchemaMeta`, `enquirySchema`)
```

---

## 3. Visitor Pages Covered (11 Public Routes)

| Route | Component | Highlights |
|---|---|---|
| `#/` | `VisitorsLandingPage` | Hero, Revolving News Ticker (Pause/Resume), Urgent Notice Bar, Track Record Stats, Latest News, Events & Camps, Gallery Spotlight + Albums/Video, Achievements Summary, Dojos, Governance |
| `#/about` | `AboutPage` | Story, Stats Card, Vision & Mission, 4 Core Values, Community Testimonials |
| `#/news` | `NewsPage` | Two clear segments on one page: **Announcements** + searchable **District News** |
| `#/events` | `EventsPage` | Dynamic ISO-computed Status (`upcoming`, `ongoing`, `completed`) & Type filters, dynamic Month Calendar + Agenda, `#/events/:id` **Sub Events** drill-down |
| `#/gallery` | `GalleryPage` | Spotlight carousel, Photo Albums & Videos tabs (`Video coming soon` / validated YouTube embed), `#/gallery/:id` Sub-Gallery photo viewer |
| `#/achievements` | `AchievementsPage` | Level, Age Group, Tournament, Discipline, Individual/Team & Search filters, zero-count auto-hide summary cards, Medal Archive table |
| `#/dojos` | `DojosPage` | Search + Area (`Bhubaneswar`, `Khordha Town`, `Jatni`, `Balugaon`) + Discipline filters + Maps links |
| `#/members` | `MembersPage` | Interactive 3-Tier Leadership & Coaching Hierarchy Tree with profile popups |
| `#/recognitions` | `RecognitionsPage` | WAO & WAI governing body cards (formal documents pending confirmation) |
| `#/faqs` | `FaqsPage` | Accordion FAQs + preview question form (preserves typed text) |
| `#/contact` | `ContactPage` | Topic-driven preview inquiry form, WAO state contact info & Google Map embed |

---

## 4. Coding Standards, CI & Security

- **One CI Command:** Run `npm run ci` from the repository root (`format:check` across client, server, scripts & config, `lint` via oxlint, `check:size`, `check:security`, client `node:test` + Vitest specs, server `node:test`, and `vite build`).
- **Max 400 Lines Per File:** Every `.js`, `.jsx`, and `.css` file in `client/src/` and `server/src/` stays `<= 400` lines (`npm run check:size` warns above `350` lines; CSS modules stay `< 300` lines).
- **Services Adapter Boundary:** Components & hooks never import `data/` directly; all data resolves asynchronously through `client/src/services/` (`npm run check:security`).
- **Security & Privacy:**
  - Zero credentials, database strings, or secrets in `client/` (`server/.env` stays gitignored).
  - Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`.
  - Dynamic URLs pass through `safeUrl()` (`https:`, `mailto:`, `tel:`, `/`, `#` only) and YouTube embeds through `getYouTubeEmbedUrl()` (`youtube-nocookie.com`).

---

## 5. Local Development Setup, `.env` & First Platform Admin

1. **Configure `server/.env`:** Copy `server/.env.example` to `server/.env` (never commit `.env`) and fill in:
   - **Core:** `PORT=4000`, `MONGODB_URI` (local or Atlas URI), `CLIENT_URL=http://localhost:5173`, `AUTH_SECRET` (random 32+ character secret), and `TRUST_PROXY=0` locally (`1` only behind Render/Nginx).
   - **First Platform Admin:** Set `PLATFORM_ADMIN_NAME`, `PLATFORM_ADMIN_EMAIL`, and `PLATFORM_ADMIN_PASSWORD`.
   - **Email OTP (optional):** `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` (Gmail App Password), and `SMTP_FROM` for Forgot Password & email change OTPs.
   - **Cloudinary Uploads (optional):** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_UPLOAD_PRESET` (signed preset with size limit), and `CLOUDINARY_FOLDER`.

2. **Seed the First Platform Admin & Starter Data:**
   Run once on a fresh database (it seeds default roles once without overwriting later role edits, and pass `npm run reset:admin --prefix server` only if resetting Platform Admin credentials):
   ```powershell
   npm run seed:admin --prefix server
   ```

3. **Start Both Processes:** Open **two terminals** from the repository root:

```powershell
# Terminal 1 — Express API Server (port 4000)
cd server
npm install
npm start
```

```powershell
# Terminal 2 — React Vite Client (port 5173)
cd client
npm install
npm run dev
```

Visit `http://localhost:5173/#/admin/login` and sign in with your seeded `PLATFORM_ADMIN_EMAIL` / `PLATFORM_ADMIN_PASSWORD`.

4. **Production Deployment API URL:**
   - The client calls `/api/...` by default (reverse-proxied to Express in same-origin hosting), or reads `VITE_API_BASE_URL` (see `client/.env.example`) when hosted on a separate origin from the API (`https://api.yourdomain.com`, with `CLIENT_URL` set in `server/.env` and `TRUST_PROXY=1` when behind a reverse proxy).
   - Server seeding reads strictly from `server/src/seed/` with zero runtime dependency on `client/`.

Run the full repository verification suite anytime from the root:

```powershell
npm run ci
```
