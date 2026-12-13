# Khurda District Wushu Association (`khordha-wushu-website`)

Official web platform for **Khurda District Wushu Association** (*Odisha State HQ Hub*), affiliated to the Wushu Association of Orissa (WAO) and Wushu Association of India (WAI).

> **Current Milestone:** Complete Visitor-Side Portal (all 11 public pages built with modular React 19 components; Admin CMS & authenticated Express CRUD follow in the next phase).

---

## 1. Architecture Overview

The repository uses a clean two-folder **Client → Server → Database** separation:

- **`client/`** (React 19 + Vite, `http://localhost:5173`): Public-facing SPA with modular components, responsive CSS design system (warm sandstone Light mode + Dark mode), and static PRD-aligned seed data.
- **`server/`** (Express 5 + Mongoose, `http://localhost:4000`): REST API backend holding database secrets in `.env` and exposing `/api/health` (`{"status":"ok","db":"connected"}`). React **never** connects directly to MongoDB.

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
│   └── check-security.mjs          # Static hygiene check (dangerous APIs, data boundaries)
├── README.md                       # Project architecture, conventions, and setup guide
├── client/
│   ├── index.html                  # App entry HTML + saved/system theme bootstrap
│   ├── package.json                # React 19, Vite, oxlint, prettier, test scripts
│   ├── .oxlintrc.json              # Linter configuration
│   ├── .prettierignore             # Prettier exclusions
│   ├── vite.config.js              # Vite configuration
│   ├── public/assets/              # Khurda emblem, WAO/WAI logos, and Wushu photography (.webp)
│   ├── tests/                      # Client `node:test` unit tests
│   └── src/
│       ├── main.jsx                # React root mount
│       ├── index.css               # Modular stylesheet imports
│       ├── App.jsx                 # Hash router, theme state, shell & modal orchestrator
│       ├── hooks/
│       │   └── useDemoSettings.js  # Dev-only preview state hook
│       ├── services/
│       │   └── enquiryService.js   # Preview submission adapter (Milestone 2 API target)
│       ├── utils/
│       │   ├── gridClass.js        # Symmetric 1/2/3-column grid layout helper
│       │   └── safeUrl.js          # Protocol allowlist sanitizer for external links
│       ├── data/                   # Typed seed data aligned with Khurda Data Fields spec
│       │   ├── siteConfig.js
│       │   ├── landingNewsEvents.js
│       │   ├── landingShowcase.js
│       │   └── aboutGovernance.js
│       ├── styles/                 # Modular CSS (each file <= 400 lines)
│       │   ├── tokens.css          # Light & dark palette tokens, buttons, pills, base typography
│       │   ├── layout.css          # Navbar, partner strip, section dots, footer
│       │   ├── landing.css         # Hero, live news ticker, urgent notice bar, spotlight, stats
│       │   ├── cards.css           # Differentiated News, Event (ticket), Gallery (album), Dojo rows
│       │   ├── calendar.css        # Interactive monthly Events Calendar & agenda list
│       │   ├── subpages.css        # Medal archive table, 3-tier org tree, FAQs, Contact
│       │   └── overlays.css        # Modals, preview dock, responsive breakpoints (1120/980/640px)
│       └── components/
│           ├── common/             # Shared UI reused across Home & subpages
│           ├── layout/             # App shell (Navbar, PartnerStrip, Footer, modals/, PreviewDock)
│           ├── home/               # Visitors' Landing Page sections
│           └── pages/              # 10 full visitor subpages (About .. Contact)
└── server/
    ├── .env.example                # Safe environment variable template
    ├── tests/                      # Express `node:test` integration tests
    └── src/
        ├── index.js                # Express server startup + /api/health mount
        ├── config/db.js            # Mongoose connection helper
        └── routes/health.js        # GET /api/health database connectivity check
```

---

## 3. Visitor Pages Covered (11 Public Routes)

| Route | Component | Highlights |
|---|---|---|
| `#/` | `VisitorsLandingPage` | Hero, Revolving News Ticker, Urgent Notice Bar, Track Record Stats, Latest News (top 3), Events & Camps (top 3), Gallery Spotlight + Albums/Video, Achievements Summary, Dojos (top 3), Governance Links |
| `#/about` | `AboutPage` | Story, Stats Card, Vision & Mission, 4 Core Values, Community Testimonials |
| `#/news` | `NewsPage` | Two clear segments on one page: **Announcements** + searchable **District News** |
| `#/events` | `EventsPage` | Status/Type filters (`Event`, `Camp`, `Other Activity`), interactive Month Calendar + Agenda, `#/events/:id` **Sub Events** drill-down |
| `#/gallery` | `GalleryPage` | Spotlight carousel, Photo Albums & Videos tabs, `#/gallery/:id` Sub-Gallery photo viewer |
| `#/achievements` | `AchievementsPage` | Level, Age Group, Tournament, Discipline, Individual/Team & Search filters, zero-count auto-hide summary cards, Medal Archive table |
| `#/dojos` | `DojosPage` | Search + Area (`Bhubaneswar`, `Khordha Town`, `Jatni`, `Balugaon`) + Discipline filters + Maps links |
| `#/members` | `MembersPage` | Interactive 3-Tier Leadership & Coaching Hierarchy Tree with profile popups |
| `#/recognitions` | `RecognitionsPage` | Confirmed WAO & WAI affiliation cards (documents pending official upload) |
| `#/faqs` | `FaqsPage` | Accordion FAQs + custom question submission form |
| `#/contact` | `ContactPage` | Topic-driven inquiry form (`Get your dojo featured`, etc.), HQ office info & Google Map embed |

---

## 4. Coding Standards & Frontend Security

- **Max 400 Lines Per File:** Every file in `client/src/` and `server/src/` is modularized to stay well under 400 lines.
- **No Duplicated Card Logic:** `NewsCardsGrid` and `EventCardsGrid` under `components/common/` power both landing page previews and dedicated subpages.
- **Linting:** Enforced via `oxlint` (`npm run lint` inside `client/`) with 0 warnings and 0 errors.
- **Frontend Security:**
  - Zero credentials, database strings, or secrets in `client/` (`server/.env` is strictly gitignored).
  - Zero `dangerouslySetInnerHTML`, `innerHTML`, or dynamic code execution; all data renders via React JSX auto-escaping.
  - External links pass through `safeUrl()` (`http:` / `https:` / `/` allowlist) and open with `rel="noopener noreferrer"`.
  - Visitor forms include `required` and `maxLength` validation; authorization checks will be enforced server-side in Express when Admin APIs are added.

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
npm run lint
npm run dev
```
