import { rateLimit } from "express-rate-limit";

export function createEnquiryLimiter(limit = 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many submissions. Please try again later." },
  });
}

export function createAuthLimiter(limit = 5) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: "Too many failed login attempts. Please wait 15 minutes.",
    },
  });
}

export const enquiryRateLimiter = createEnquiryLimiter();
export const authRateLimiter = createAuthLimiter();
