import express from "express";
import { createMessagesController } from "../controllers/messagesController.js";
import { enquiryRateLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import {
  enquirySchema,
  faqQuestionSchema,
} from "../validation/enquirySchema.js";

export function createMessagesRouter(store, middleware, options = {}) {
  const router = express.Router();
  const controller = createMessagesController(store, options.auditStore);
  const limiter = options.enquiryLimiter || enquiryRateLimiter;

  router.post(
    "/contact",
    limiter,
    validateBody(enquirySchema),
    controller.submitContact,
  );
  router.post(
    "/faq",
    limiter,
    validateBody(faqQuestionSchema),
    controller.submitFaq,
  );

  router.use(middleware.requireAuth);
  router.get("/", controller.list);
  router.delete("/:id", controller.remove);

  return router;
}
