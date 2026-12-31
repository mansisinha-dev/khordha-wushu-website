import { randomInt } from "node:crypto";
import { SCREEN_CATALOG } from "../constants/permissions.js";
import { resolveEffectivePermissions } from "../middleware/auth.js";
import { httpError } from "../utils/httpError.js";
import { sendOtpEmail } from "../utils/mailer.js";
import {
  claimAndVerifyOtp,
  hashOtp,
  MAX_OTP_ATTEMPTS,
  OTP_TTL_MS,
} from "../utils/otpHelper.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  createSessionToken,
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifySessionToken,
} from "../utils/token.js";
import { safeRecordAudit } from "./auditService.js";

const REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export async function loginAccount(
  store,
  audit,
  { email, password, rememberMe },
) {
  const rawUser = await store.findUserByEmail(email);
  const valid =
    rawUser && (await verifyPassword(password, rawUser.passwordHash));
  if (!valid) throw httpError(401, "Invalid email or password");
  if (rawUser.isActive === false) {
    throw httpError(403, "Account is turned off. Contact your administrator.");
  }

  const serialized = store.serializeUser(rawUser);
  const permissions = resolveEffectivePermissions(rawUser);
  const cookieTtl = rememberMe ? REMEMBER_TTL_MS : SESSION_TTL_MS;
  const cookieToken = createSessionToken(
    serialized.id,
    cookieTtl,
    rawUser.sessionVersion ?? 1,
  );
  await safeRecordAudit(
    audit,
    { ...serialized, permissions },
    {
      action: "Signed In",
      section: "Account",
      target: serialized.email,
      summary: rememberMe
        ? "Signed in to CMS console (Remember Me enabled)."
        : "Signed in to CMS console.",
    },
  );
  return {
    cookieToken,
    cookieTtl,
    user: { ...serialized, permissions },
    catalog: SCREEN_CATALOG,
  };
}

export async function logoutAccount(store, cookieHeader) {
  try {
    const cookies = parseCookieHeader(cookieHeader);
    const decoded = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (decoded?.sub && store.updateUser) {
      await store.updateUser(decoded.sub, { bumpSessionVersion: true });
    }
  } catch {
    // Always clear cookie even if session lookup fails during sign-out
  }
}

export async function requestPasswordReset(store, audit, { email }) {
  const rawUser = await store.findUserByEmail(email);
  if (rawUser && rawUser.isActive !== false && store.updateUser) {
    const otp = String(randomInt(100000, 1000000));
    await store.updateUser(String(rawUser._id || rawUser.id), {
      resetRequestedAt: new Date(),
      resetOtpHash: hashOtp(otp),
      resetOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      resetOtpAttempts: 0,
    });
    const delivery = await sendOtpEmail({
      to: rawUser.email,
      purpose: "reset",
      otp,
      userName: rawUser.name,
    });
    await safeRecordAudit(
      audit,
      { name: rawUser.name, actorRole: "Reset Flow" },
      {
        action: "OTP Requested",
        section: "Account",
        target: rawUser.email,
        summary: delivery.sent
          ? "Sent 6-digit password reset OTP email."
          : "Logged password reset request (SMTP not configured).",
      },
    );
  }
  return {
    message:
      "If this email has an account, we've sent a 6-digit verification code.",
  };
}

export async function resetPasswordWithOtp(
  store,
  audit,
  { email, otp, newPassword },
) {
  const rawUser = await store.findUserByEmail(email);
  const expired =
    !rawUser?.resetOtpExpiresAt ||
    new Date(rawUser.resetOtpExpiresAt).getTime() < Date.now();
  if ((rawUser?.resetOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    throw httpError(
      429,
      "Too many wrong attempts. Please request a new OTP code.",
    );
  }
  if (
    !rawUser ||
    rawUser.isActive === false ||
    expired ||
    !rawUser.resetOtpHash
  ) {
    throw httpError(400, "Invalid or expired OTP code.");
  }
  const check = await claimAndVerifyOtp(
    store,
    String(rawUser._id || rawUser.id),
    "reset",
    otp,
  );
  if (!check.ok) throw httpError(check.status, check.error);

  const passwordHash = await hashPassword(newPassword);
  await store.updateUser(String(rawUser._id || rawUser.id), {
    passwordHash,
    mustChangePassword: false,
    bumpSessionVersion: true,
  });
  await safeRecordAudit(
    audit,
    { name: rawUser.name, actorRole: "Reset Flow" },
    {
      action: "Password Reset",
      section: "Account",
      target: rawUser.email,
      summary: "Password updated using 6-digit email OTP.",
    },
  );
  return { ok: true, message: "Password reset cleanly! You can now sign in." };
}

export async function changeOwnPassword(
  store,
  audit,
  auth,
  { currentPassword, newPassword },
) {
  const rawUser = await store.findUserById(auth.id);
  if (!rawUser) throw httpError(401, "Session is invalid");
  const matches = await verifyPassword(currentPassword, rawUser.passwordHash);
  if (!matches) throw httpError(400, "Current password is incorrect");

  const passwordHash = await hashPassword(newPassword);
  await store.updateUser(auth.id, {
    passwordHash,
    mustChangePassword: false,
    bumpSessionVersion: true,
  });
  const refreshed = await store.findUserById(auth.id);
  const nextVersion =
    refreshed?.sessionVersion ?? (rawUser.sessionVersion ?? 1) + 1;
  await safeRecordAudit(audit, auth, {
    action: "Password Changed",
    section: "Account",
    target: auth.email,
    summary: "Updated own account password.",
  });
  return {
    cookieToken: createSessionToken(auth.id, SESSION_TTL_MS, nextVersion),
    cookieTtl: SESSION_TTL_MS,
    body: { ok: true, message: "Password updated successfully" },
  };
}

export async function requestEmailChangeOtp(store, auth, { newEmail }) {
  const nextEmail = newEmail.toLowerCase().trim();
  const existing = await store.findUserByEmail(nextEmail);
  if (!existing) {
    const otp = String(randomInt(100000, 1000000));
    await store.updateUser(auth.id, {
      pendingEmail: nextEmail,
      pendingEmailOtpHash: hashOtp(otp),
      pendingEmailOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
      pendingEmailOtpAttempts: 0,
    });
    await sendOtpEmail({
      to: nextEmail,
      purpose: "email",
      otp,
      userName: auth.name,
    });
  }
  return {
    message:
      "If this email is available, we've sent a 6-digit verification code.",
  };
}

export async function verifyEmailChangeOtp(
  store,
  audit,
  auth,
  { newEmail, otp },
) {
  const normalized = newEmail.toLowerCase().trim();
  const rawUser = await store.findUserById(auth.id);
  const expired =
    !rawUser?.pendingEmailOtpExpiresAt ||
    new Date(rawUser.pendingEmailOtpExpiresAt).getTime() < Date.now();
  if ((rawUser?.pendingEmailOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
    throw httpError(429, "Too many wrong attempts. Please request a new code.");
  }
  if (
    !rawUser ||
    rawUser.pendingEmail !== normalized ||
    expired ||
    !rawUser.pendingEmailOtpHash
  ) {
    throw httpError(400, "Invalid or expired verification code.");
  }
  const check = await claimAndVerifyOtp(
    store,
    auth.id,
    "email",
    otp,
    normalized,
  );
  if (!check.ok) throw httpError(check.status, check.error);

  const dup = await store.findUserByEmail(normalized);
  if (dup && String(dup._id || dup.id) !== auth.id) {
    throw httpError(409, "An account with this email already exists");
  }
  const user = await store.updateUser(auth.id, {
    email: normalized,
    pendingEmail: null,
    pendingEmailOtpHash: null,
    pendingEmailOtpExpiresAt: null,
    bumpSessionVersion: true,
  });
  const refreshed = await store.findUserById(auth.id);
  const nextVersion =
    refreshed?.sessionVersion ?? (rawUser.sessionVersion ?? 1) + 1;
  await safeRecordAudit(audit, auth, {
    action: "Email Updated",
    section: "Account",
    target: normalized,
    summary: `Verified & changed account email from ${auth.email} to ${normalized}.`,
  });
  return {
    cookieToken: createSessionToken(auth.id, SESSION_TTL_MS, nextVersion),
    cookieTtl: SESSION_TTL_MS,
    body: { user, message: "Email verified and updated!" },
  };
}
