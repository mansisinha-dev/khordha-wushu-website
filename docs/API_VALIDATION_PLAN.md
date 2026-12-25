# Milestone 2 API Validation & Hardening Plan

Every Express route added in Milestone 2 pairs global security middleware with endpoint-level validation and rate limiting.

## 1. Global Middleware (`server/src/app.js`)

- **`helmet()`**: Sets strict HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, removes `X-Powered-By`).
- **`cors({ origin: process.env.CLIENT_URL || false })`**: Blocks unintended cross-origin browser requests by default.
- **`express.json({ limit: "100kb" })`**: Prevents oversized JSON payloads.
- **`notFoundHandler` (`server/src/middleware/errorHandlers.js`)**: Returns JSON `404` (`{ "error": "Not found" }`) for unknown routes instead of HTML.
- **`errorHandler` (`server/src/middleware/errorHandlers.js`)**: Logs the full error internally on the server and sends generic `{ "error": "Something went wrong" }` to the client (never exposing stack traces or DB internals).

## 2. Public Form Validation & Rate Limits (Ready for Milestone 2)

| Planned Endpoint | Middleware | Zod Schema Limits (`server/src/validation/enquirySchema.js`) |
|---|---|---|
| `POST /api/enquiries` | `enquiryRateLimiter` (`10` requests / `15 min` per IP) + `validateBody(enquirySchema)` | `topic` (`1..80`), `name` (`1..80`), `email` (`email, <= 120`), `phone` (`10..16`, `10` digits or `+countryCode` + `10` digits), `message` (`1..800`) |
| `POST /api/faqs/questions` | `enquiryRateLimiter` (`10` requests / `15 min` per IP) + `validateBody(faqQuestionSchema)` | `question` (`1..240`) |

Both schemas match the client `maxLength` attributes in `ContactPage.jsx` (`80`, `120`, `16`, `800`) and `FaqsPage.jsx` (`240`).
