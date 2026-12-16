import express from "express";
import { enquiryRateLimiter } from "../middleware/rateLimit.js";
import { safeRecordAudit } from "../services/auditService.js";
import {
  enquirySchema,
  faqQuestionSchema,
  validateBody,
} from "../validation/enquirySchema.js";

function canPerm(auth, code) {
  return auth?.isPlatformAdmin || (auth?.permissions || []).includes(code);
}

export function createMessagesRouter(store, middleware, options = {}) {
  const router = express.Router();
  const limiter = options.enquiryLimiter || enquiryRateLimiter;
  const auditStore = options.auditStore;

  router.post(
    "/contact",
    limiter,
    validateBody(enquirySchema),
    async (req, res, next) => {
      try {
        const msg = await store.createMessage({
          type: "contact",
          ...req.validatedBody,
        });
        return res.status(201).json({
          ok: true,
          id: msg.id,
          message:
            "Thank you — your inquiry has been submitted to Khurda District Wushu Association.",
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/faq",
    limiter,
    validateBody(faqQuestionSchema),
    async (req, res, next) => {
      try {
        const msg = await store.createMessage({
          type: "faq",
          question: req.validatedBody.question,
        });
        return res.status(201).json({
          ok: true,
          id: msg.id,
          message:
            "Thank you — your question has been submitted for FAQ review.",
        });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.use(middleware.requireAuth);

  router.get("/", async (req, res, next) => {
    try {
      const allowedTypes = [];
      if (canPerm(req.auth, "contact.messages.view")) {
        allowedTypes.push("contact");
      }
      if (canPerm(req.auth, "faqs.questions.view")) {
        allowedTypes.push("faq");
      }
      if (allowedTypes.length === 0) {
        return res.status(403).json({
          error:
            "Permission denied (contact.messages.view or faqs.questions.view)",
        });
      }
      const messages = await store.listMessages(allowedTypes);
      return res.json({ messages });
    } catch (err) {
      return next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const target = await store.findMessageById(req.params.id);
      if (!target) {
        return res.status(404).json({ error: "Message not found" });
      }
      const reqPerm =
        target.type === "faq"
          ? "faqs.questions.delete"
          : "contact.messages.delete";
      if (!canPerm(req.auth, reqPerm)) {
        return res
          .status(403)
          .json({ error: `Permission denied (${reqPerm})` });
      }
      await store.deleteMessage(req.params.id);
      await safeRecordAudit(auditStore, req.auth, {
        action: "Deleted",
        section: "Visitor Inbox",
        target: target.name || target.email || target.type,
        summary: `Removed ${target.type} submission from Visitor Inbox.`,
      });
      return res.json({ ok: true });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
