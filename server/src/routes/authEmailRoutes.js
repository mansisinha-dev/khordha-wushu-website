import { randomInt } from "node:crypto";
import { safeRecordAudit } from "../services/auditService.js";
import { sendOtpEmail } from "../utils/mailer.js";
import {
  buildCookieOptions,
  claimAndVerifyOtp,
  hashOtp,
  MAX_OTP_ATTEMPTS,
  OTP_TTL_MS,
} from "../utils/otpHelper.js";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from "../utils/token.js";
import { validateBody } from "../validation/enquirySchema.js";
import {
  requestEmailOtpSchema,
  verifyEmailOtpSchema,
} from "../validation/authSchemas.js";

export function mountEmailOtpRoutes(
  router,
  store,
  middleware,
  { emailOtpLimiter, audit },
) {
  router.post(
    "/email-otp",
    middleware.requireAuth,
    emailOtpLimiter,
    validateBody(requestEmailOtpSchema),
    async (req, res, next) => {
      try {
        const nextEmail = req.validatedBody.newEmail.toLowerCase().trim();
        const existing = await store.findUserByEmail(nextEmail);
        if (!existing) {
          const otp = String(randomInt(100000, 1000000));
          await store.updateUser(req.auth.id, {
            pendingEmail: nextEmail,
            pendingEmailOtpHash: hashOtp(otp),
            pendingEmailOtpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
            pendingEmailOtpAttempts: 0,
          });
          await sendOtpEmail({
            to: nextEmail,
            purpose: "email",
            otp,
            userName: req.auth.name,
          });
        }
        return res.json({
          message:
            "If this email is available, we've sent a 6-digit verification code.",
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
        if ((rawUser?.pendingEmailOtpAttempts || 0) >= MAX_OTP_ATTEMPTS) {
          return res.status(429).json({
            error: "Too many wrong attempts. Please request a new code.",
          });
        }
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
        const check = await claimAndVerifyOtp(
          store,
          req.auth.id,
          "email",
          otp,
          normalized,
        );
        if (!check.ok) {
          return res.status(check.status).json({ error: check.error });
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
}
