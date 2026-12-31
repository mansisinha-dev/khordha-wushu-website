# API Validation, Security & Rate-Limiting Plan

Every Express route in `server/src/` pairs global security middleware with endpoint-level authentication, RBAC permissions, Zod validation, and rate limiting.

## 1. Global Middleware (`server/src/app.js`)

- **`helmet()`**: Sets strict HTTP security headers and removes `X-Powered-By`.
- **`cors({ origin: config.clientUrl, credentials: true })`**: Restricts cross-origin browser requests to the configured client origin while allowing `HttpOnly` session cookies.
- **`express.json({ limit: "100kb" })`**: Prevents oversized JSON payloads.
- **`requestLogger` (`server/src/utils/logger.js`)**: Logs 1-line HTTP method, path, status code, and latency outside test runs.
- **`notFoundHandler` (`server/src/middleware/errorHandlers.js`)**: Returns JSON `404` (`{ "error": "Not found" }`) for unknown routes.
- **`errorHandler` (`server/src/middleware/errorHandlers.js`)**: Logs unexpected errors server-side via `logger.error` and sends `{ "error": "Something went wrong" }` to the client (never exposing stack traces or database internals).

## 2. Endpoint Reference

### Health & Public Submissions

| Method & Path | Access / Rate Limit | Validation (`server/src/validation/`) |
|---|---|---|
| `GET /api/health` | Public | Returns `{ status: "ok", db: "connected" \| "disconnected" }` |
| `POST /api/messages/contact` | Public · `10` req / `15 min` per IP (`enquiryRateLimiter`) | `enquirySchema`: `topic` (`1..80`), `name` (`1..80`), `email` (`<= 120`), `phone` (`10..16`, `PHONE_REGEX`), `message` (`1..800`) |
| `POST /api/messages/faq` | Public · `10` req / `15 min` per IP (`enquiryRateLimiter`) | `faqQuestionSchema`: `question` (`1..240`) |

### Authentication & Account (`server/src/routes/auth.js`)

| Method & Path | Access / Rate Limit | Validation (`authSchemas.js`) |
|---|---|---|
| `POST /api/auth/login` | Public · `5` failed attempts / `15 min` | `loginSchema`: `email`, `password` (`1..72`), `rememberMe` |
| `POST /api/auth/logout` | Public | Clears `HttpOnly` session cookie |
| `POST /api/auth/forgot-password` | Public · `5` req / `15 min` | `forgotPasswordSchema`: `email` (`<= 120`) |
| `POST /api/auth/reset-password-otp` | Public · `5` req / `15 min` | `resetPasswordOtpSchema`: `email`, `otp` (`6` digits), `newPassword` (`8..72`, upper + lower + digit) |
| `GET /api/auth/me` | `requireAuth` | Returns authenticated user profile & effective permissions |
| `PATCH /api/auth/password` | `requireAuth` | `changePasswordSchema`: `currentPassword`, `newPassword` (`8..72`, strong) |
| `POST /api/auth/email-otp` | `requireAuth` · `5` req / `15 min` | `requestEmailOtpSchema`: `newEmail` (`<= 120`) |
| `POST /api/auth/verify-email-otp` | `requireAuth` | `verifyEmailOtpSchema`: `newEmail`, `otp` (`6` digits) |

### Users, Roles, Audit & Media

| Method & Path | Required Permission / Guard | Validation |
|---|---|---|
| `GET /api/users` | `requireAuth` + `admin.users.view` | — |
| `POST /api/users` | `requireAuth` + `admin.users.create` | `createUserSchema`: `name` (`2..80`), unique `email`, strong `password`, `roleIds`, `isPlatformAdmin`, `mustChangePassword` |
| `PATCH /api/users/:id` | `requireAuth` + `admin.users.edit` | `updateUserSchema`: optional `name`, `email`, strong `password`, `roleIds`, `mustChangePassword` |
| `PATCH /api/users/:id/toggle` | `requireAuth` + `admin.users.hide` | Toggles active status |
| `DELETE /api/users/:id` | `requireAuth` + `admin.users.delete` | Hierarchy & last-Platform-Admin guards |
| `GET /api/roles` | `requireAuth` + `admin.roles.view` | — |
| `POST /api/roles` | `requireAuth` + `admin.roles.create` | `createRoleSchema`: `name` (`2..50`), `description` (`<= 160`), valid `permissions` |
| `PATCH /api/roles/:id` | `requireAuth` + `admin.roles.edit` | `updateRoleSchema` |
| `PATCH /api/roles/:id/toggle` | `requireAuth` + `admin.roles.hide` | Toggles role active status |
| `DELETE /api/roles/:id` | `requireAuth` + `admin.roles.delete` | Prevents deleting roles in use |
| `GET /api/messages` | `requireAuth` (`contact.messages.view` / `faqs.questions.view` checked in service) | Lists visitor enquiries & FAQ questions |
| `DELETE /api/messages/:id` | `requireAuth` (`contact.messages.delete` / `faqs.questions.delete` checked in service) | Removes a visitor message |
| `GET /api/audit` | `requireAuth` + `admin.audit.view` | Optional search filter across actor/section/action/summary |
| `POST /api/media/signature` | `requireAuth` + matching upload permission in `mediaService` | Signed Cloudinary upload parameters (`image` <= 10 MB, `video` <= 50 MB) |

### Dynamic CMS (`server/src/routes/cms.js`)

| Method & Path | Permission / Notes |
|---|---|
| `GET /api/cms/public` | Public; returns sanitized visible content across all `CMS_MODULES` |
| `GET /api/cms/:module` | `<permPrefix>.view`; returns items plus server-derived `fields` metadata (`cmsSchemaMeta.js`) |
| `POST /api/cms/:module` | `<permPrefix>.edit` (`kind === "one"`) or `<permPrefix>.create` (`kind === "many"`); validated by module Zod schema |
| `PATCH /api/cms/:module/:id` | `<permPrefix>.edit`; validated by module Zod schema |
| `PATCH /api/cms/:module/:id/toggle` | `<permPrefix>.hide`; toggles item visibility |
| `DELETE /api/cms/:module/:id` | `<permPrefix>.delete`; removes item |
