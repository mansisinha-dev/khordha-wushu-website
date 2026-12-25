import { randomInt } from "node:crypto";
import express from "express";
import { SCREEN_CATALOG } from "../constants/permissions.js";
import { resolveEffectivePermissions } from "../middleware/auth.js";
import { createAuthLimiter } from "../middleware/rateLimit.js";
import { safeRecordAudit } from "../services/auditService.js";
import { sendOtpEmail } from "../utils/mailer.js";
import {
  buildCookieOptions,
  hashOtp,
  OTP_TTL_MS,
  recordFailedOtpAttempt,
} from "../utils/otpHelper.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  createSessionToken,
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifySessionToken,
} from "../utils/token.js";
import { validateBody } from "../validation/enquirySchema.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  requestEmailOtpSchema,
  resetPasswordOtpSchema,
  verifyEmailOtpSchema,
} from "../validation/authSchemas.js";

const REMEMBER_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function createAuthRouter(store, middleware, options = {}) {
  const router = express.Router();
  const loginLimiter =
    options.loginLimiter ||
    createAuthLimiter(5, { skipSuccessfulRequests: true });
  const forgotLimiter =
    options.forgotLimiter ||
    options.loginLimiter ||
    createAuthLimiter(5, {
      skipSuccessfulRequests: false,
      message: "Too many password reset requests. Please wait 15 minutes.",
    });
  const resetOtpLimiter =
    options.resetOtpLimiter ||
    options.loginLimiter ||
    createAuthLimiter(5, {
      skipSuccessfulRequests: false,
      message: "Too many code verification attempts. Please wait 15 minutes.",
    });
  const emailOtpLimiter =
    options.emailOtpLimiter ||
    options.loginLimiter ||
    createAuthLimiter(5, {
      skipSuccessfulRequests: false,
      message: "Too many email verification attempts. Please wait 15 minutes.",
    });
  const audit = options.auditStore;

  router.post(
    "/login",
    loginLimiter,
    validateBody(loginSchema),
    async (req, res, next) => {
      try {
        const { email, password, rememberMe } = req.validatedBody;
        const rawUser = await store.findUserByEmail(email);
        const valid =
          rawUser && (await verifyPassword(password, rawUser.passwordHash));
        if (!valid) {
          return res.status(401).json({ error: "Invalid email or password" });
        }
        if (rawUser.isActive === false) {
          return res.status(403).json({
            error: "Account is turned off. Contact your administrator.",
          });
        }

        const serialized = store.serializeUser(rawUser);
        const permissions = resolveEffectivePermissions(rawUser);
        const ttl = rememberMe ? REMEMBER_TTL_MS : SESSION_TTL_MS;
        const token = createSessionToken(
          serialized.id,
          ttl,
          rawUser.sessionVersion ?? 1,
        );
        res.cookie(SESSION_COOKIE_NAME, token, buildCookieOptions(ttl));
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
        return res.json({
          user: { ...serialized, permissions },
          catalog: SCREEN_CATALOG,
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post("/logout", async (req, res) => {
    try {
      const cookies = parseCookieHeader(req.headers.cookie);
      const decoded = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
      if (decoded?.sub && store.updateUser) {
        await store.updateUser(decoded.sub, { bumpSessionVersion: true });
      }
    } catch {
      // Always clear cookie even if session lookup fails during sign-out
    }
    res.clearCookie(SESSION_COOKIE_NAME, buildCookieOptions(0));
    res.json({ ok: true });
  });

  router.post(
    "/forgot-password",
    forgotLimiter,
    validateBody(forgotPasswordSchema),
    async (req, res, next) => {
      try {
        const rawUser = await store.findUserByEmail(req.validatedBody.email);
        let delivery = { sent: false };
        if (rawUser && rawUser.isActive !== false && store.updateUser) {
          const otp = String(randomInt(100000, 1000000));
          await store.updateUser(String(rawUser._id || rawUser.id), {
            resetRequestedAt: new Date(),
            resetOtpHash: hashOtp(otp),
            resetOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
            resetOtpAttempts: 0,
          });
          delivery = await sendOtpEmail({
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
        return res.json({
          emailSent: Boolean(delivery.sent),
          message: delivery.sent
            ? "A 6-digit verification OTP has been sent to your email (valid for 10 minutes)."
            : delivery.reason === "SMTP_SEND_FAILED"
              ? "Reset request logged, but SMTP failed to send the email — check your SMTP_USER / Gmail App Password in server/.env."
              : "Reset request logged. Note: email OTP delivery requires SMTP_USER and SMTP_PASS in server/.env, or your Platform Admin can set a temporary password in Users.",
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/reset-password-otp",
    resetOtpLimiter,
    validateBody(resetPasswordOtpSchema),
    async (req, res, next) => {
      try {
        const { email, otp, newPassword } = req.validatedBody;
        const rawUser = await store.findUserByEmail(email);
        const expired =
          !rawUser?.resetOtpExpiresAt ||
          new Date(rawUser.resetOtpExpiresAt).getTime() < Date.now();
        if (
          !rawUser ||
          rawUser.isActive === false ||
          expired ||
          !rawUser.resetOtpHash
        ) {
          return res
            .status(400)
            .json({ error: "Invalid or expired OTP code." });
        }
        if (rawUser.resetOtpHash !== hashOtp(otp)) {
          const locked = await recordFailedOtpAttempt(
            store,
            String(rawUser._id || rawUser.id),
            "reset",
            rawUser.resetOtpAttempts,
          );
          return res.status(locked ? 429 : 400).json({
            error: locked
              ? "Too many wrong attempts. Please request a new OTP code."
              : "Invalid or expired OTP code.",
          });
        }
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
        return res.json({
          ok: true,
          message: "Password reset cleanly! You can now sign in.",
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.get("/me", middleware.requireAuth, (req, res) => {
    res.json({ user: req.auth, catalog: SCREEN_CATALOG });
  });

  router.patch(
    "/password",
    middleware.requireAuth,
    validateBody(changePasswordSchema),
    async (req, res, next) => {
      try {
        const rawUser = await store.findUserById(req.auth.id);
        if (!rawUser)
          return res.status(401).json({ error: "Session is invalid" });
        const { currentPassword, newPassword } = req.validatedBody;
        const matches = await verifyPassword(
          currentPassword,
          rawUser.passwordHash,
        );
        if (!matches) {
          return res
            .status(400)
            .json({ error: "Current password is incorrect" });
        }
        const passwordHash = await hashPassword(newPassword);
        await store.updateUser(req.auth.id, {
          passwordHash,
          mustChangePassword: false,
          bumpSessionVersion: true,
        });
        const refreshed = await store.findUserById(req.auth.id);
        const nextVersion =
          refreshed?.sessionVersion ?? (rawUser.sessionVersion ?? 1) + 1;
        res.cookie(
          SESSION_COOKIE_NAME,
          createSessionToken(req.auth.id, SESSION_TTL_MS, nextVersion),
          buildCookieOptions(SESSION_TTL_MS),
        );
        await safeRecordAudit(audit, req.auth, {
          action: "Password Changed",
          section: "Account",
          target: req.auth.email,
          summary: "Updated own account password.",
        });
        return res.json({ ok: true, message: "Password updated successfully" });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/email-otp",
    middleware.requireAuth,
    emailOtpLimiter,
    validateBody(requestEmailOtpSchema),
    async (req, res, next) => {
      try {
        const nextEmail = req.validatedBody.newEmail.toLowerCase().trim();
        const existing = await store.findUserByEmail(nextEmail);
        if (existing) {
          return res
            .status(409)
            .json({ error: "An account with this email already exists" });
        }
        const otp = String(randomInt(100000, 1000000));
        await store.updateUser(req.auth.id, {
          pendingEmail: nextEmail,
          pendingEmailOtpHash: hashOtp(otp),
          pendingEmailOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
          pendingEmailOtpAttempts: 0,
        });
        const delivery = await sendOtpEmail({
          to: nextEmail,
          purpose: "email",
          otp,
          userName: req.auth.name,
        });
        return res.json({
          emailSent: Boolean(delivery.sent),
          message: delivery.sent
            ? `Verification OTP sent to ${nextEmail} (valid 10 minutes).`
            : "SMTP email is not configured in server/.env yet — ask your Platform Admin to update your email or configure SMTP_USER & SMTP_PASS.",
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/verify-email-otp",
    middleware.requireAuth,
    validateBody(verifyEmailOtpSchema),
    async (req, res, next) => {
      try {
        const { newEmail, otp } = req.validatedBody;
        const normalized = newEmail.toLowerCase().trim();
        const rawUser = await store.findUserById(req.auth.id);
        const expired =
          !rawUser?.pendingEmailOtpExpiresAt ||
          new Date(rawUser.pendingEmailOtpExpiresAt).getTime() < Date.now();
        if (
          !rawUser ||
          rawUser.pendingEmail !== normalized ||
          expired ||
          !rawUser.pendingEmailOtpHash
        ) {
          return res
            .status(400)
            .json({ error: "Invalid or expired verification code." });
        }
        if (rawUser.pendingEmailOtpHash !== hashOtp(otp)) {
          const locked = await recordFailedOtpAttempt(
            store,
            req.auth.id,
            "email",
            rawUser.pendingEmailOtpAttempts,
          );
          return res.status(locked ? 429 : 400).json({
            error: locked
              ? "Too many wrong attempts. Please request a new code."
              : "Invalid or expired verification code.",
          });
        }
        const dup = await store.findUserByEmail(normalized);
        if (dup && String(dup._id || dup.id) !== req.auth.id) {
          return res
            .status(409)
            .json({ error: "An account with this email already exists" });
        }
        const user = await store.updateUser(req.auth.id, {
          email: normalized,
          pendingEmail: null,
          pendingEmailOtpHash: null,
          pendingEmailOtpExpiresAt: null,
          bumpSessionVersion: true,
        });
        const refreshed = await store.findUserById(req.auth.id);
        const nextVersion =
          refreshed?.sessionVersion ?? (rawUser.sessionVersion ?? 1) + 1;
        res.cookie(
          SESSION_COOKIE_NAME,
          createSessionToken(req.auth.id, SESSION_TTL_MS, nextVersion),
          buildCookieOptions(SESSION_TTL_MS),
        );
        await safeRecordAudit(audit, req.auth, {
          action: "Email Updated",
          section: "Account",
          target: normalized,
          summary: `Verified & changed account email from ${req.auth.email} to ${normalized}.`,
        });
        return res.json({ user, message: "Email verified and updated!" });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
