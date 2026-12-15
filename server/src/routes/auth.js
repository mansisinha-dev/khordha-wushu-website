import express from "express";
import { SCREEN_CATALOG } from "../constants/permissions.js";
import { resolveEffectivePermissions } from "../middleware/auth.js";
import { authRateLimiter } from "../middleware/rateLimit.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from "../utils/token.js";
import { validateBody } from "../validation/enquirySchema.js";
import {
  changePasswordSchema,
  loginSchema,
} from "../validation/authSchemas.js";

function cookieOptions(maxAge = SESSION_TTL_MS) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}

export function createAuthRouter(store, middleware, options = {}) {
  const router = express.Router();
  const limiter = options.loginLimiter || authRateLimiter;

  router.post(
    "/login",
    limiter,
    validateBody(loginSchema),
    async (req, res, next) => {
      try {
        const { email, password } = req.validatedBody;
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
        const token = createSessionToken(serialized.id);
        res.cookie(SESSION_COOKIE_NAME, token, cookieOptions());
        return res.json({
          user: { ...serialized, permissions },
          catalog: SCREEN_CATALOG,
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post("/logout", (_req, res) => {
    res.clearCookie(SESSION_COOKIE_NAME, cookieOptions(0));
    res.json({ ok: true });
  });

  router.get("/me", middleware.requireAuth, (req, res) => {
    res.json({
      user: req.auth,
      catalog: SCREEN_CATALOG,
    });
  });

  router.patch(
    "/password",
    middleware.requireAuth,
    validateBody(changePasswordSchema),
    async (req, res, next) => {
      try {
        const rawUser = await store.findUserById(req.auth.id);
        if (!rawUser) {
          return res.status(401).json({ error: "Session is invalid" });
        }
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
        });
        return res.json({ ok: true, message: "Password updated successfully" });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
