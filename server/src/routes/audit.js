import express from "express";
import { createAuditController } from "../controllers/auditController.js";

export function createAuditRouter(auditStore, middleware) {
  const router = express.Router();
  const controller = createAuditController(auditStore);

  router.use(middleware.requireAuth);
  router.get(
    "/",
    middleware.requirePermission("admin.audit.view"),
    controller.list,
  );

  return router;
}
