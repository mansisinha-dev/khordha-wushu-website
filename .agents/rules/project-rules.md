---
trigger: always_on
---

# Khurda District Wushu Association — Project Rules & SOP

Follow these rules in every session for `khordha-wushu-website`:

## 1. Milestone & Scope Order
- **Visitor Side First:** Build and verify all 11 public visitor pages (`Home`, `About Us`, `News`, `Events`, `Gallery`, `Achievements`, `Explore Dojos`, `Association Members`, `Official Recognitions`, `FAQs`, `Contact Us`) before starting any Admin CMS or authentication UI.
- **No Unapproved Admin Scope:** Keep visitor routes strictly read-only until Admin APIs and role/permission middleware are implemented on Express.
- **Honest Content Only:** Never invent people, phone numbers, registration numbers, certificates, quotes, medal counts, or news claims. Unconfirmed entries must carry `sample: true`, display a visible `"Sample content"` label, and use clear placeholders. Only display logos and affiliations confirmed by the association.
- **Honest Previews:** Never show `"sent"`, `"received"`, or a playable video button for something that does not really happen. Unconnected forms must display a `"Preview only"` notice without clearing user input, and videos without a real `videoUrl` must display `"Video coming soon"`.

## 2. Folder & Component Architecture
- Keep frontend (`client/`) and backend (`server/`) cleanly separated in one repository.
- Organize `client/src/` by responsibility:
  - `components/common/`: Reusable UI primitives shared across views (`PageHero`, `EmptyState`, `NewsCardsGrid`, `EventCardsGrid`).
  - `components/layout/`: Shell & overlay chrome (`Navbar`, `PartnerStrip`, `Footer`, `SectionDots`, `Modal`, `LandingModals`, `PreviewDock`).
  - `components/home/`: Visitors' Landing Page sections (`HeroSection`, `NewsTickerBanner`, `TrackRecordSection`, previews, `GovernanceSection`).
  - `components/pages/`: Dedicated visitor pages (`AboutPage`, `NewsPage`, `EventsPage`, `GalleryPage`, `AchievementsPage`, `DojosPage`, `MembersPage`, `RecognitionsPage`, `FaqsPage`, `ContactPage`).
  - `data/`: Seed data matching the finalized Khurda Data Fields schema.
  - `styles/`: Modular CSS sheets (`tokens.css`, `layout.css`, `landing.css`, `cards.css`, `calendar.css`, `subpages.css`, `overlays.css`).
  - `utils/`: Shared pure helpers (`safeUrl.js`, `gridClass.js`).
- **Rule of Reuse:** Extract shared card/grid UI into `components/common/` instead of duplicating markup between Home previews and full subpages.

## 3. Coding Standards & File Size
- **Strict File Length Cap:** Every code and stylesheet file in `client/src/` and `server/src/` must stay **at most 400 lines**. Split large views or stylesheets by domain before approaching the limit.
- **Lint & Build Gate:** All client changes must pass `npm run lint` (`oxlint` with 0 warnings, 0 errors) and `npm run build` (`vite build`).
- **Naming Conventions:** Use `PascalCase` for React components (`.jsx`), `camelCase` for utilities/data exports (`.js`), and lowercase kebab-case for CSS modifiers/classes.
- **State & Props:** Keep shared navigation/modal state minimal in `App.jsx` and local page filters inside their page components. Never export non-component constants from `.jsx` component files (keep Fast Refresh clean).

## 4. Frontend Security Standards
- **Zero Secrets on Client:** Never place `MONGODB_URI`, passwords, API keys, or admin secrets in `client/`. Only `server/.env` stores secrets and must remain listed in `.gitignore`.
- **No Raw HTML Injection:** Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`. Always render strings safely through React JSX escaping.
- **Safe External URLs:** Validate dynamic external links (`mapUrl`, social/share links) through `safeUrl()` (`https:` / `http:` / `/` allowlist) and include `rel="noopener noreferrer"` on all `target="_blank"` anchors.
- **Authorization Lives on Express:** UI hiding is never security. All permission checks (`page.section.action` tokens) and write validation must be enforced on Express endpoints.
- **Form Hygiene:** Validate and bound visitor form inputs (`required`, `maxLength`, trimmed text) without storing sensitive PII in `localStorage`.
