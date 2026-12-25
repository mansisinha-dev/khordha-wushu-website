import { createHash } from "node:crypto";
import { SESSION_TTL_MS } from "./token.js";

export const OTP_TTL_MS = 10 * 60 * 1000;
export const MAX_OTP_ATTEMPTS = 5;

export function hashOtp(code) {
  return createHash("sha256").update(String(code)).digest("hex");
}

export function buildCookieOptions(maxAge = SESSION_TTL_MS) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export async function recordFailedOtpAttempt(store, userId, kind, current) {
  const nextCount = (current || 0) + 1;
  const locked = nextCount >= MAX_OTP_ATTEMPTS;
  if (kind === "reset") {
    await store.updateUser(userId, {
      resetOtpHash: locked ? null : undefined,
      resetOtpExpiresAt: locked ? null : undefined,
      resetOtpAttempts: locked ? 0 : nextCount,
    });
  } else {
    await store.updateUser(userId, {
      pendingEmailOtpHash: locked ? null : undefined,
      pendingEmailOtpExpiresAt: locked ? null : undefined,
      pendingEmailOtpAttempts: locked ? 0 : nextCount,
    });
  }
  return locked;
}
