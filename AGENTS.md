# Khurda District Wushu Association — Agent Rules & SOP (`AGENTS.md`)

Canonical instructions for every AI agent and contributor working on `khordha-wushu-website`.

---

## 1. Honest Content & Previews
- **Honest Content Everywhere:** Never invent people, phone numbers, registration numbers, certificates, quotes, medal counts, or news claims. This rule covers **every sentence in components, page titles, and meta tags**, not only `data/`. Never write `"Verified"`, `"Official"`, `"State HQ"`, or a promise of a reply unless it is true today.
- **Confirmed Affiliations Only & Asset Cleanup:** Unconfirmed records must carry `sample: true`, display a visible `"Sample content"` badge, and use neutral placeholders. Only display logos and details whose source and permission are confirmed. **Delete unused files from `public/`** rather than merely hiding them in `data/`.
- **Honest Forms & Previews:** Show a visible `"Preview only"` notice **before the first form field** on unconnected forms, and include `"Preview"` on submit buttons without clearing visitor input. Every form input must have a visible `<label htmlFor>` matched to an `id`. Videos without a valid `videoUrl` must display `"Video coming soon"`.
- **Dev-Only Controls:** Developer tools such as `PreviewDock` must only mount when `import.meta.env.DEV` is `true` so production bundles strip them cleanly.

## 2. Data, Services, Content & Styles Architecture
- **Services Boundary:** Only files inside `client/src/services/` may import from `client/src/data/`. Components and hooks must never import `client/src/data/` directly.
- **Caching & Immutable Copies:** Service functions cache shared in-flight/resolved calls per visit (with a `clear()` helper for tests) and return defensive copies (`structuredClone`) rather than mutating source data. Always render navigation fallbacks (at least Home link + short notice) if layout services fail.
- **Async Hook & States:** Components fetch data via `useAsyncData()` and render loading and error (`"Try again"`) states.
- **Record Integrity:** Every list record in `data/` carries a unique `id`, plus `visible` and `displayOrder` where applicable. Keys in React lists must use stable unique IDs rather than display text or array indexes. Interactive elements without inner controls must use native `<button>` or `<a>` elements rather than `<div role="button">`.
- **No Content or Colors Outside Data/Tokens:** Page headings, subtitles, section intros, and background images come from `data/` through a service (`SectionBackground`), and components contain zero typed fallback copy. Avoid hard-coded hex colors outside `styles/tokens.css`, keep `@media` phone rules alongside the section stylesheet they modify, and keep inline `style={{ ... }}` strictly for dynamic runtime values.
- **Real Dates:** Store event `startDate` / `endDate` and news `publishedOn` as `YYYY-MM-DD` strings. Derive formatted dates, booleans (`Boolean(...)`), calendar positions, and event statuses (`upcoming`, `ongoing`, `completed`) from `utils/dates.js`.

## 3. Milestone Order, Folders & File Size
- **Visitor Side First & Server Hardening:** Keep all 11 public visitor pages read-only until Admin APIs are added. Every Express route must pair request validation (`zod`), security headers (`helmet`), rate limiting on public forms, a JSON `404` handler, and a central error handler that never leaks internal details or stack traces.
- **Clear Separation:** Keep `client/` and `server/` separated. Inside `client/src/`, organize strictly by `components/common/`, `components/layout/`, `components/home/`, `components/pages/`, `data/`, `services/`, `hooks/`, `styles/`, and `utils/`.
- **Rule of Reuse:** Extract shared UI (`NewsCardsGrid`, `EventCardsGrid`, `SiteImage`, `SectionBackground`) into `components/common/`.
- **Strict File Size Discipline:** Split any `.js`, `.jsx`, or `.css` file in `client/src/` or `server/src/` when it passes **350 lines** (warning threshold) and keep every file **at most 400 lines** (CI fail threshold via `npm run check:size`). Keep CSS files well under 300 lines.
- **Naming Conventions:** Use `PascalCase` for `.jsx` components, `camelCase` for `.js` utilities/services/hooks/data exports, and lowercase kebab-case for CSS classes/modifiers.

## 4. Security, Accessibility & Media Hygiene
- **Zero Client Secrets:** Never store `MONGODB_URI`, credentials, tokens, or secrets in `client/`. Only `server/.env` holds secrets and stays gitignored.
- **CMS RBAC & Admin Safety Rules:**
  - **Permissions Never Role Names:** Always authorize every action by exact `page.section.action` permission code on the server and UI; never check role names (such as `"Association Admin"`) in code.
  - **Nobody Grants What They Lack:** Never allow creating, editing, or assigning a role containing permissions the acting user does not hold (`global.look.*` stays Platform Admin only).
  - **Nobody Manages a Stronger Account or Role:** A user may only view/edit/toggle/delete accounts when `canManage(actor, target)` passes (Platform Admin, or actor holds every permission assigned to target), and may only modify non-system roles whose existing permissions they hold (`isSystem` roles remain Platform Admin only).
  - **Last Admin Cannot Be Locked Out:** Refuse any user or role change that would leave zero active non-Platform-Admin accounts holding both `admin.users.edit` and `admin.roles.edit`.
  - **Session, Temp Password & Media Hardening:** Bump `sessionVersion` on sign-out, password change/reset, email verification, deactivation, and admin edits; enforce `mustChangePassword` server-side in `requireAuth`; require section create/edit permissions on `/api/media/signature` (signed formats/preset) and validate Cloudinary cloud paths; never enumerate accounts or expose `.env` details in OTP responses; set `trust proxy` only when `TRUST_PROXY=1`.
- **No Raw HTML Execution:** Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`. Rely on React JSX escaping.
- **Safe External & Media URLs:** Pass external URLs (`mapEmbedUrl`, `mapQueryUrl`, external anchors) through `safeUrl()` (`https:`, `mailto:`, `tel:`, and relative `/` or `#` only) and images through `getImageUrl()` / `<SiteImage>`. Validate YouTube video embeds strictly against `youtube.com`/`youtu.be` via `getYouTubeEmbedUrl()` (`youtube-nocookie.com`). Keep `rel="noopener noreferrer"` on `target="_blank"` anchors.
- **Resilient Storage & Accessibility:** Wrap `localStorage` access in `utils/storage.js` (`try/catch`), respect `prefers-color-scheme` and `prefers-reduced-motion`, provide `"Skip to content"` navigation, keyboard `Escape` handling, focus management, and `loading="lazy"` on below-the-fold images.

## 5. Git Workflow, CI & Living Documentation
- **Branch & PR Flow:** Never push directly to `main`. Use one focused branch and pull request per task. Keep commits small and single-purpose (**formatting goes in its own separate commit**; each feature/fix commit covers one clear area).
- **CI Gate (Client, Server & Scripts):** Always run `npm run ci` (`format:check`, `lint`, `check:size`, `check:security`, client & server `node:test`, and `build`) covering `client/`, `server/`, `scripts/`, and root config before pushing or merging.
- **Doc & Markdown Sync:** Keep Markdown copies of finalized requirements under `docs/requirements/` (scrubbed of old unconfirmed contact placeholders) and update `README.md` in the same PR when structure or routes change.
- **Correction → Permanent Rule:** Whenever the same review correction or bug pattern happens twice, add a permanent rule here in `AGENTS.md` so it cannot recur.
