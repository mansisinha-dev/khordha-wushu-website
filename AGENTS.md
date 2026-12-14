# Khurda District Wushu Association — Agent Rules & SOP (`AGENTS.md`)

Canonical instructions for every AI agent and contributor working on `khordha-wushu-website`.

---

## 1. Honest Content & Previews
- **Honest Content Only:** Never invent people, phone numbers, registration numbers, certificates, quotes, medal counts, or news claims. Unconfirmed records must carry `sample: true`, display a visible `"Sample content"` badge, and use neutral placeholders (never realistic fake mobile numbers or official IDs).
- **Confirmed Affiliations Only:** Only display association names, addresses, phones, emails, and partner logos confirmed by the association (`WAO` and `WAI` unless explicitly expanded).
- **Honest Previews:** Never show `"sent"`, `"received"`, or a playable play button for features that are not connected yet. Unconnected visitor forms must show a clear `"Preview only"` notice without clearing visitor input, and videos without a valid `videoUrl` must display `"Video coming soon"`.
- **Dev-Only Controls:** Developer tools such as `PreviewDock` must only mount when `import.meta.env.DEV` is `true` so production bundles strip them cleanly.

## 2. Data, Services & Dates Architecture
- **Services Boundary:** Only files inside `client/src/services/` may import from `client/src/data/`. Components and hooks must never import `client/src/data/` directly.
- **Async Service Pattern:** Every service function is `async` and returns a Promise of ready-to-render data (reading local seed data now; swapping to `fetch()` in Milestone 2). Components fetch data via `useAsyncData()` and render loading and error (`"Try again"`) states.
- **Record Integrity:** Every list record in `data/` carries a unique `id`, plus `visible` and `displayOrder` where applicable. Keys in React lists must use stable unique IDs rather than display text or array indexes.
- **No Content or Layout Styles in JSX:** Never hardcode addresses, phone numbers, emails, or option lists inside components — keep them in `client/src/data/`. Avoid inline `style={{ ... }}` in components except for genuinely per-item dynamic values (e.g., background images); put layout styles in `client/src/styles/`.
- **Real Dates:** Store event `startDate` / `endDate` and news `publishedOn` as `YYYY-MM-DD` strings. Derive formatted dates, calendar positions, and event statuses (`upcoming`, `ongoing`, `completed`) from `utils/dates.js`.

## 3. Milestone Order, Folders & File Size
- **Visitor Side First:** Keep all 11 public visitor pages read-only and verified before starting any Admin CMS or auth UI. Authorization checks (`page.section.action`) and write validation live on Express (`server/`).
- **Clear Separation:** Keep `client/` and `server/` separated. Inside `client/src/`, organize strictly by `components/common/`, `components/layout/`, `components/home/`, `components/pages/`, `data/`, `services/`, `hooks/`, `styles/`, and `utils/`.
- **Rule of Reuse:** Extract shared UI (such as `NewsCardsGrid`, `EventCardsGrid`, `<SiteImage>`) into `components/common/` instead of duplicating markup.
- **Strict 400-Line Limit:** Every `.js`, `.jsx`, and `.css` file in `client/src/` and `server/src/` must remain **at most 400 lines** (enforced by `npm run check:size`). Split files cleanly by responsibility before approaching the cap.
- **Naming Conventions:** Use `PascalCase` for `.jsx` components, `camelCase` for `.js` utilities/services/hooks/data exports, and lowercase kebab-case for CSS classes/modifiers. Keep Vite Fast Refresh clean (no non-component exports from `.jsx` files).

## 4. Security, Accessibility & Media Hygiene
- **Zero Client Secrets:** Never store `MONGODB_URI`, credentials, tokens, or secrets in `client/`. Only `server/.env` holds secrets and stays gitignored.
- **No Raw HTML Execution:** Never use `dangerouslySetInnerHTML`, `innerHTML`, or `eval()`. Rely on React JSX escaping.
- **Safe External & Media URLs:** Pass external URLs from data through `safeUrl()` (`https:`, `mailto:`, `tel:`, and relative `/` or `#` only). Validate embedded video links strictly against trusted YouTube hosts (`youtube.com`, `youtu.be`) and render via `https://www.youtube-nocookie.com/embed/...`. Keep `rel="noopener noreferrer"` on all `target="_blank"` anchors.
- **Resilient Storage & Accessibility:** Wrap `localStorage` access in `utils/storage.js` (`try/catch`), respect `prefers-color-scheme` and `prefers-reduced-motion`, provide `"Skip to content"` navigation, keyboard `Escape` handling, and `loading="lazy"` on below-the-fold images.

## 5. Git Workflow, CI & Living Documentation
- **Branch & PR Flow:** Never push directly to `main`. Use one focused branch and pull request per task, with small logical commits (`feat:`, `fix:`, `style:`, `chore:`, `docs:`).
- **CI Gate:** Always run `npm run ci` (`format:check`, `lint`, `check:size`, `check:security`, client & server `node:test`, and `build`) before opening or merging a pull request.
- **Doc Sync Rule:** Whenever folder structure, scripts, or routes change, update `README.md` in the same PR.
- **Correction → Permanent Rule:** Whenever the same review correction or bug pattern happens twice, add a permanent rule here in `AGENTS.md` so it cannot recur.
