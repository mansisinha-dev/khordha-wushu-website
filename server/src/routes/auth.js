import express from "express";
import { createAuthController } from "../controllers/authController.js";
import { createAuthRouteLimiters } from "../middleware/rateLimit.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  requestEmailOtpSchema,
  resetPasswordOtpSchema,
  verifyEmailOtpSchema,
} from "../validation/authSchemas.js";
import { validateBody } from "../validation/enquirySchema.js";

export function createAuthRouter(store, middleware, options = {}) {
  const router = express.Router();
  const controller = createAuthController(store, options.auditStore);
  const { requireAuth } = middleware;
  const limiters = createAuthRouteLimiters(options);

  router.post(
    "/login",
    limiters.loginLimiter,
    validateBody(loginSchema),
    controller.login,
  );
  router.post("/logout", controller.logout);
  router.post(
    "/forgot-password",
    limiters.forgotLimiter,
    validateBody(forgotPasswordSchema),
    controller.forgotPassword,
  );
  router.post(
    "/reset-password-otp",
    limiters.resetOtpLimiter,
    validateBody(resetPasswordOtpSchema),
    controller.resetPasswordOtp,
  );
  router.get("/me", requireAuth, controller.me);
  router.patch(
    "/password",
    requireAuth,
    validateBody(changePasswordSchema),
    controller.changePassword,
  );
  router.post(
    "/email-otp",
    requireAuth,
    limiters.emailOtpLimiter,
    validateBody(requestEmailOtpSchema),
    controller.requestEmailOtp,
  );
  router.post(
    "/verify-email-otp",
    requireAuth,
    validateBody(verifyEmailOtpSchema),
    controller.verifyEmailOtp,
  );

  return router;
}
