import { SCREEN_CATALOG } from "../constants/permissions.js";
import {
  changeOwnPassword,
  loginAccount,
  logoutAccount,
  requestEmailChangeOtp,
  requestPasswordReset,
  resetPasswordWithOtp,
  verifyEmailChangeOtp,
} from "../services/authService.js";
import { buildCookieOptions } from "../utils/otpHelper.js";
import { SESSION_COOKIE_NAME } from "../utils/token.js";

export function createAuthController(store, audit) {
  return {
    async login(req, res) {
      const result = await loginAccount(store, audit, req.validatedBody);
      res.cookie(
        SESSION_COOKIE_NAME,
        result.cookieToken,
        buildCookieOptions(result.cookieTtl),
      );
      return res.json({ user: result.user, catalog: result.catalog });
    },
    async logout(req, res) {
      await logoutAccount(store, req.headers.cookie);
      res.clearCookie(SESSION_COOKIE_NAME, buildCookieOptions(0));
      return res.json({ ok: true });
    },
    async forgotPassword(req, res) {
      return res.json(
        await requestPasswordReset(store, audit, req.validatedBody),
      );
    },
    async resetPasswordOtp(req, res) {
      return res.json(
        await resetPasswordWithOtp(store, audit, req.validatedBody),
      );
    },
    me(req, res) {
      return res.json({ user: req.auth, catalog: SCREEN_CATALOG });
    },
    async changePassword(req, res) {
      const result = await changeOwnPassword(
        store,
        audit,
        req.auth,
        req.validatedBody,
      );
      res.cookie(
        SESSION_COOKIE_NAME,
        result.cookieToken,
        buildCookieOptions(result.cookieTtl),
      );
      return res.json(result.body);
    },
    async requestEmailOtp(req, res) {
      return res.json(
        await requestEmailChangeOtp(store, req.auth, req.validatedBody),
      );
    },
    async verifyEmailOtp(req, res) {
      const result = await verifyEmailChangeOtp(
        store,
        audit,
        req.auth,
        req.validatedBody,
      );
      res.cookie(
        SESSION_COOKIE_NAME,
        result.cookieToken,
        buildCookieOptions(result.cookieTtl),
      );
      return res.json(result.body);
    },
  };
}
