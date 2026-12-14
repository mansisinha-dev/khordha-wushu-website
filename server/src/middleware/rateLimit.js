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

export const enquiryRateLimiter = createEnquiryLimiter();
