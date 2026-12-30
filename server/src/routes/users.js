import express from "express";
import { createUsersController } from "../controllers/usersController.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validation/authSchemas.js";
import { validateBody } from "../validation/enquirySchema.js";

export function createUsersRouter(store, middleware, auditStore) {
  const router = express.Router();
  const controller = createUsersController(store, auditStore);
  const { requireAuth, requirePermission } = middleware;

  router.use(requireAuth);
  router.get("/", requirePermission("admin.users.view"), controller.list);
  router.post(
    "/",
    requirePermission("admin.users.create"),
    validateBody(createUserSchema),
    controller.create,
  );
  router.patch(
    "/:id",
    requirePermission("admin.users.edit"),
    validateBody(updateUserSchema),
    controller.update,
  );
  router.patch(
    "/:id/toggle",
    requirePermission("admin.users.hide"),
    controller.toggle,
  );
  router.delete(
    "/:id",
    requirePermission("admin.users.delete"),
    controller.remove,
  );

  return router;
}
