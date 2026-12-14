# Khurda District Wushu Association (`khordha-wushu-website`)

Public information portal for **Khurda District Wushu Association**, affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI).

> **Current Milestone:** Complete Visitor-Side Portal (all 11 public pages built with modular React 19 components, async `services/`, CI checks, and hardened security/accessibility; Admin CMS & Express API endpoints follow in the next phase).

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
│   ├── API_VALIDATION_PLAN.md      # Milestone 2 Zod limits, rate limits & error policy
│   ├── CONFLICTS_LOG.md            # Open & resolved content/design confirmations
│   ├── IMAGE_PLACEHOLDERS.md       # Asset inventory & confirmation status
│   └── requirements/               # Finalized Data Fields & Permissions (.md + .pdf)
├── README.md                       # Project architecture, conventions, and setup guide
├── client/
│   ├── index.html                  # App entry HTML + safe theme/color-scheme bootstrap
│   ├── README.md                   # Pointer to root documentation
│   ├── package.json                # React 19, Vite, oxlint, prettier, test scripts
│   ├── .oxlintrc.json              # Linter configuration
│   ├── .prettierignore             # Prettier exclusions
│   ├── vite.config.js              # Vite configuration
│   ├── public/assets/              # Lightweight favicon.png, logos & Wushu .webp media
│   ├── tests/                      # Client `node:test` suites (dates, URLs, grid, data IDs)
│   └── src/
│       ├── main.jsx                # React root mount
│       ├── index.css               # Modular stylesheet imports
│       ├── App.jsx                 # Hash router, lazy subpages, theme, skip-link & shell
│       ├── hooks/
│       │   ├── useAsyncData.js     # Async loading / error / retry state hook
│       │   ├── useDemoSettings.js  # Dev-only preview state hook
│       │   ├── useDocumentTitle.js # Dynamic per-route title & meta sync via siteService
│       │   └── usePageContent.js   # Memoized pageContent loader hook
│       ├── services/               # Cached async adapters with defensive cloning (sole importers of data/)
│       ├── utils/
│       │   ├── dates.js            # ISO YYYY-MM-DD parser, formatter, status & calendar math
│       │   ├── gridClass.js        # Symmetric 1/2/3-column grid layout helper
│       │   ├── safeUrl.js          # HTTPS/mailto/tel allowlist & YouTube-nocookie helper
│       │   └── storage.js          # Safe try/catch localStorage wrapper
│       ├── data/                   # Typed seed & page-content data aligned with specs
│       ├── styles/                 # 13 modular CSS sheets (each <= 300 lines; tokens.css only for hex)
│       └── components/
│           ├── common/             # Shared UI (PageHero, SectionBackground, SectionHead, SiteImage, cards)
│           ├── layout/             # App shell (Navbar, PartnerStrip, Footer, Modal, modals/)
│           ├── home/               # Visitors' Landing Page sections
│           └── pages/              # 11 lazy-loaded visitor subpages (About .. Contact)
└── server/
    ├── .env.example                # Safe environment variable template
    ├── package.json                # Express server scripts (`start`, `dev`, `test`)
    ├── tests/                      # Express `node:test` suites (`health.test.js`, `security.test.js`)
    └── src/
        ├── app.js                  # Express app, Helmet, CORS, rate limit & error handlers
        ├── index.js                # Database connection & server listener startup
        ├── config/db.js            # Mongoose connection helper
        ├── middleware/             # Centralized 404/error handlers & rate limiting
        ├── validation/             # Zod request validation schemas (`enquirySchema.js`)
        └── routes/health.js        # GET /api/health database connectivity check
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

- **One CI Command:** Run `npm run ci` from the repository root (`format:check` across client, server, scripts & config, `lint` via oxlint, `check:size`, `check:security`, client & server `node:test`, and `vite build`).
- **Max 400 Lines Per File:** Every `.js`, `.jsx`, and `.css` file in `client/src/` and `server/src/` stays `<= 400` lines (`npm run check:size` warns above `350` lines; CSS modules stay `< 300` lines).
- **Services Adapter Boundary:** Components & hooks never import `data/` directly; all data resolves asynchronously through `client/src/services/` (`npm run check:security`).
- **Security & Privacy:**
  - Zero credentials, database strings, or secrets in `client/` (`server/.env` stays gitignored).
  - Zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`.
  - Dynamic URLs pass through `safeUrl()` (`https:`, `mailto:`, `tel:`, `/`, `#` only) and YouTube embeds through `getYouTubeEmbedUrl()` (`youtube-nocookie.com`).

---

## 5. Local Development Setup

Open **two terminals** from the repository root:

```powershell
# Terminal 1 — Express API Server (port 4000)
cd server
npm install
npm run dev
```

```powershell
# Terminal 2 — React Vite Client (port 5173)
cd client
npm install
npm run dev
```

Run the full repository verification suite anytime from the root:

```powershell
npm run ci
```
