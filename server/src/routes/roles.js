import express from "express";
import {
  PLATFORM_ONLY_PERMISSIONS,
  SCREEN_CATALOG,
} from "../constants/permissions.js";
import { safeRecordAudit } from "../services/auditService.js";
import { canManageRole, preservesDistrictAdmin } from "../utils/adminSafety.js";
import { validateBody } from "../validation/enquirySchema.js";
import {
  createRoleSchema,
  updateRoleSchema,
} from "../validation/authSchemas.js";

function findDisallowedPermissions(auth, requested) {
  if (auth.isPlatformAdmin) return [];
  const callerSet = new Set(auth.permissions || []);
  return requested.filter(
    (code) => PLATFORM_ONLY_PERMISSIONS.has(code) || !callerSet.has(code),
  );
}

export function createRolesRouter(store, middleware, auditStore) {
  const router = express.Router();
  router.use(middleware.requireAuth);

  router.get(
    "/",
    middleware.requirePermission("admin.roles.view"),
    async (_req, res, next) => {
      try {
        const roles = await store.listRoles();
        return res.json({ roles, catalog: SCREEN_CATALOG });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/",
    middleware.requirePermission("admin.roles.create"),
    validateBody(createRoleSchema),
    async (req, res, next) => {
      try {
        const { name, description, permissions } = req.validatedBody;
        const disallowed = findDisallowedPermissions(req.auth, permissions);
        if (disallowed.length > 0) {
          return res.status(403).json({
            error: `Cannot grant permissions you do not hold: ${disallowed.join(", ")}`,
          });
        }
        const existing = await store.findRoleByName(name);
        if (existing) {
          return res
            .status(409)
            .json({ error: "A role with this name already exists" });
        }
        const role = await store.createRole({ name, description, permissions });
        await safeRecordAudit(auditStore, req.auth, {
          action: "Created",
          section: "Roles & Permissions",
          target: role.name,
          summary: `Created role "${role.name}" with ${permissions.length} permission(s).`,
        });
        return res.status(201).json({ role });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.patch(
    "/:id",
    middleware.requirePermission("admin.roles.edit"),
    validateBody(updateRoleSchema),
    async (req, res, next) => {
      try {
        const existing = await store.findRoleById(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Role not found" });
        }
        if (!canManageRole(req.auth, existing)) {
          return res.status(403).json({
            error:
              "Cannot edit a system role or a role with permissions you do not hold",
          });
        }
        const { name, description, permissions } = req.validatedBody;
        if (name && name !== existing.name) {
          const dup = await store.findRoleByName(name);
          if (dup && dup.id !== existing.id) {
            return res
              .status(409)
              .json({ error: "A role with this name already exists" });
          }
        }
        if (permissions !== undefined) {
          const disallowed = findDisallowedPermissions(req.auth, permissions);
          if (disallowed.length > 0) {
            return res.status(403).json({
              error: `Cannot grant permissions you do not hold: ${disallowed.join(", ")}`,
            });
          }
          const callerHasRole = (req.auth.roles || []).some(
            (r) => r.id === existing.id,
          );
          if (
            !req.auth.isPlatformAdmin &&
            callerHasRole &&
            !permissions.includes("admin.roles.edit")
          ) {
            return res.status(400).json({
              error: "Cannot remove admin.roles.edit from your own active role",
            });
          }
          if (
            !(await preservesDistrictAdmin(store, req.auth, {
              updatedRole: { ...existing, permissions },
            }))
          ) {
            return res.status(400).json({
              error:
                "Cannot leave zero active district administrators with user and role editing access",
            });
          }
        }
        const role = await store.updateRole(req.params.id, {
          name,
          description,
          permissions,
        });
        await safeRecordAudit(auditStore, req.auth, {
          action: "Updated",
          section: "Roles & Permissions",
          target: role?.name || existing.name,
          summary: `Updated role settings for "${role?.name || existing.name}".`,
        });
        return res.json({ role });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.patch(
    "/:id/toggle",
    middleware.requirePermission("admin.roles.hide"),
    async (req, res, next) => {
      try {
        const existing = await store.findRoleById(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Role not found" });
        }
        if (!canManageRole(req.auth, existing)) {
          return res.status(403).json({
            error:
              "Cannot hide or show a system role or a role with permissions you do not hold",
          });
        }
        const callerHasRole = (req.auth.roles || []).some(
          (r) => r.id === existing.id,
        );
        if (
          !req.auth.isPlatformAdmin &&
          callerHasRole &&
          existing.isActive !== false
        ) {
          return res.status(400).json({
            error: "Cannot turn off a role assigned to your own account",
          });
        }
        if (
          existing.isActive !== false &&
          !(await preservesDistrictAdmin(store, req.auth, {
            updatedRole: { ...existing, isActive: false },
          }))
        ) {
          return res.status(400).json({
            error:
              "Cannot hide this role because no active district administrator would remain",
          });
        }
        const role = await store.updateRole(req.params.id, {
          isActive: !existing.isActive,
        });
        await safeRecordAudit(auditStore, req.auth, {
          action: role.isActive ? "Shown" : "Hidden",
          section: "Roles & Permissions",
          target: role.name,
          summary: `${role.isActive ? "Activated" : "Hid"} role "${role.name}".`,
        });
        return res.json({ role });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.delete(
    "/:id",
    middleware.requirePermission("admin.roles.delete"),
    async (req, res, next) => {
      try {
        const existing = await store.findRoleById(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Role not found" });
        }
        if (!canManageRole(req.auth, existing)) {
          return res.status(403).json({
            error:
              "Cannot delete a system role or a role with permissions you do not hold",
          });
        }
        if (existing.userCount > 0) {
          return res.status(409).json({
            error: `${existing.userCount} user(s) still have this role — reassign them before deleting`,
          });
        }
        await store.deleteRole(req.params.id);
        await safeRecordAudit(auditStore, req.auth, {
          action: "Deleted",
          section: "Roles & Permissions",
          target: existing.name,
          summary: `Deleted role "${existing.name}".`,
        });
        return res.json({ ok: true });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
