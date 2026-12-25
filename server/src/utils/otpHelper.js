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

export async function claimAndVerifyOtp(
  store,
  userId,
  kind,
  otp,
  expectedEmail = "",
) {
  const isReset = kind === "reset";
  const hashField = isReset ? "resetOtpHash" : "pendingEmailOtpHash";
  const expField = isReset ? "resetOtpExpiresAt" : "pendingEmailOtpExpiresAt";
  const attField = isReset ? "resetOtpAttempts" : "pendingEmailOtpAttempts";

  const claimed = store.consumeOtpAttempt
    ? await store.consumeOtpAttempt(userId, kind, MAX_OTP_ATTEMPTS)
    : null;

  if (!claimed) {
    return {
      ok: false,
      status: 429,
      error: "Too many wrong attempts. Please request a new OTP code.",
    };
  }
  if (expectedEmail && claimed.pendingEmail !== expectedEmail) {
    return {
      ok: false,
      status: 400,
      error: "Invalid or expired verification code.",
    };
  }
  if (claimed[hashField] !== hashOtp(otp)) {
    const exhausted = (claimed[attField] || 0) >= MAX_OTP_ATTEMPTS;
    if (exhausted && store.updateUser) {
      await store.updateUser(userId, {
        [hashField]: null,
        [expField]: null,
      });
    }
    return {
      ok: false,
      status: exhausted ? 429 : 400,
      error: exhausted
        ? "Too many wrong attempts. Please request a new OTP code."
        : isReset
          ? "Invalid or expired OTP code."
          : "Invalid or expired verification code.",
    };
  }
  return { ok: true, user: claimed };
}
