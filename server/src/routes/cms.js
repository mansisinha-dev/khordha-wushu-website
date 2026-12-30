import express from "express";
import { createCmsController } from "../controllers/cmsController.js";
import { CMS_MODULES } from "../validation/cmsSchemas.js";

function createRequireModulePermission(middleware) {
  return (action) => (req, res, next) => {
    const cfg = CMS_MODULES[req.params.module];
    if (!cfg) return res.status(404).json({ error: "Unknown CMS module" });
    req.cmsModule = cfg;
    const permAction =
      action === "save" ? (cfg.kind === "one" ? "edit" : "create") : action;
    return middleware.requirePermission(`${cfg.permPrefix}.${permAction}`)(
      req,
      res,
      next,
    );
  };
}

export function createCmsRouter(store, middleware, auditStore) {
  const router = express.Router();
  const controller = createCmsController(store, auditStore);
  const requireModulePermission = createRequireModulePermission(middleware);

  router.get("/public", controller.listPublic);
  router.use(middleware.requireAuth);

  router.get(
    "/:module",
    requireModulePermission("view"),
    controller.listModule,
  );
  router.post(
    "/:module",
    requireModulePermission("save"),
    controller.saveModuleItem,
  );
  router.patch(
    "/:module/:id",
    requireModulePermission("edit"),
    controller.updateModuleItem,
  );
  router.patch(
    "/:module/:id/toggle",
    requireModulePermission("hide"),
    controller.toggleModuleItem,
  );
  router.delete(
    "/:module/:id",
    requireModulePermission("delete"),
    controller.removeModuleItem,
  );

  return router;
}
