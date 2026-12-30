import express from "express";
import { createRolesController } from "../controllers/rolesController.js";
import {
  createRoleSchema,
  updateRoleSchema,
} from "../validation/authSchemas.js";
import { validateBody } from "../validation/enquirySchema.js";

export function createRolesRouter(store, middleware, auditStore) {
  const router = express.Router();
  const controller = createRolesController(store, auditStore);
  const { requireAuth, requirePermission } = middleware;

  router.use(requireAuth);
  router.get("/", requirePermission("admin.roles.view"), controller.list);
  router.post(
    "/",
    requirePermission("admin.roles.create"),
    validateBody(createRoleSchema),
    controller.create,
  );
  router.patch(
    "/:id",
    requirePermission("admin.roles.edit"),
    validateBody(updateRoleSchema),
    controller.update,
  );
  router.patch(
    "/:id/toggle",
    requirePermission("admin.roles.hide"),
    controller.toggle,
  );
  router.delete(
    "/:id",
    requirePermission("admin.roles.delete"),
    controller.remove,
  );

  return router;
}
