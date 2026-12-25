import { rateLimit } from "express-rate-limit";

export function createEnquiryLimiter(limit = 10) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
    message: { error: "Too many submissions. Please try again later." },
  });
}

export function createAuthLimiter(
  limit = 5,
  {
    skipSuccessfulRequests = true,
    message = "Too many failed login attempts. Please wait 15 minutes.",
  } = {},
) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
    message: { error: message },
  });
}

export const enquiryRateLimiter = createEnquiryLimiter();
export const authRateLimiter = createAuthLimiter();
