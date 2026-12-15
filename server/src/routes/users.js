import express from "express";
import { hashPassword } from "../utils/password.js";
import { validateBody } from "../validation/enquirySchema.js";
import {
  createUserSchema,
  updateUserSchema,
} from "../validation/authSchemas.js";

function validateAssignableRoles(auth, roles) {
  if (auth.isPlatformAdmin) return null;
  const callerSet = new Set(auth.permissions || []);
  for (const role of roles) {
    const extra = (role.permissions || []).filter((p) => !callerSet.has(p));
    if (extra.length > 0) {
      return `Cannot assign role "${role.name}" with permissions you do not hold`;
    }
  }
  return null;
}

export function createUsersRouter(store, middleware) {
  const router = express.Router();
  router.use(middleware.requireAuth);

  router.get(
    "/",
    middleware.requirePermission("admin.users.view"),
    async (_req, res, next) => {
      try {
        const users = await store.listUsers();
        return res.json({ users });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.post(
    "/",
    middleware.requirePermission("admin.users.create"),
    validateBody(createUserSchema),
    async (req, res, next) => {
      try {
        const {
          name,
          email,
          password,
          roleIds,
          isPlatformAdmin,
          mustChangePassword,
        } = req.validatedBody;

        if (isPlatformAdmin && !req.auth.isPlatformAdmin) {
          return res.status(403).json({
            error: "Only a Platform Admin can create another Platform Admin",
          });
        }
        const existing = await store.findUserByEmail(email);
        if (existing) {
          return res
            .status(409)
            .json({ error: "An account with this email already exists" });
        }
        const resolvedRoles = await store.findRolesByIds(roleIds);
        if (resolvedRoles.length !== roleIds.length) {
          return res
            .status(400)
            .json({ error: "One or more selected roles do not exist" });
        }
        const roleErr = validateAssignableRoles(req.auth, resolvedRoles);
        if (roleErr) {
          return res.status(403).json({ error: roleErr });
        }

        const passwordHash = await hashPassword(password);
        const user = await store.createUser({
          name,
          email,
          passwordHash,
          roleIds: resolvedRoles.map((r) => r.id),
          isPlatformAdmin: Boolean(isPlatformAdmin && req.auth.isPlatformAdmin),
          mustChangePassword,
        });
        return res.status(201).json({ user });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.patch(
    "/:id",
    middleware.requirePermission("admin.users.edit"),
    validateBody(updateUserSchema),
    async (req, res, next) => {
      try {
        const target = await store.findUserById(req.params.id);
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }
        if (target.isPlatformAdmin && !req.auth.isPlatformAdmin) {
          return res.status(403).json({
            error: "Platform Admin account cannot be edited by other users",
          });
        }

        const { name, email, password, roleIds, mustChangePassword } =
          req.validatedBody;
        if (email && email.toLowerCase() !== target.email) {
          const dup = await store.findUserByEmail(email);
          if (
            dup &&
            String(dup._id || dup.id) !== String(target._id || target.id)
          ) {
            return res
              .status(409)
              .json({ error: "An account with this email already exists" });
          }
        }

        let nextRoleIds;
        if (roleIds !== undefined) {
          const resolvedRoles = await store.findRolesByIds(roleIds);
          if (resolvedRoles.length !== roleIds.length) {
            return res
              .status(400)
              .json({ error: "One or more selected roles do not exist" });
          }
          const roleErr = validateAssignableRoles(req.auth, resolvedRoles);
          if (roleErr) {
            return res.status(403).json({ error: roleErr });
          }
          nextRoleIds = resolvedRoles.map((r) => r.id);
        }

        const patch = {
          name,
          email,
          roleIds: nextRoleIds,
          mustChangePassword,
        };
        if (password) {
          patch.passwordHash = await hashPassword(password);
          if (mustChangePassword === undefined) patch.mustChangePassword = true;
        }
        const user = await store.updateUser(req.params.id, patch);
        return res.json({ user });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.patch(
    "/:id/toggle",
    middleware.requirePermission("admin.users.hide"),
    async (req, res, next) => {
      try {
        const target = await store.findUserById(req.params.id);
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }
        const targetId = String(target._id || target.id);
        if (targetId === req.auth.id) {
          return res
            .status(400)
            .json({ error: "Cannot turn off your own active account" });
        }
        if (target.isPlatformAdmin) {
          return res.status(403).json({
            error: "Platform Admin account cannot be turned off",
          });
        }
        const user = await store.updateUser(req.params.id, {
          isActive: target.isActive === false,
        });
        return res.json({ user });
      } catch (err) {
        return next(err);
      }
    },
  );

  router.delete(
    "/:id",
    middleware.requirePermission("admin.users.delete"),
    async (req, res, next) => {
      try {
        const target = await store.findUserById(req.params.id);
        if (!target) {
          return res.status(404).json({ error: "User not found" });
        }
        const targetId = String(target._id || target.id);
        if (targetId === req.auth.id) {
          return res
            .status(400)
            .json({ error: "Cannot delete your own active account" });
        }
        if (target.isPlatformAdmin) {
          return res.status(403).json({
            error: "Platform Admin account cannot be deleted",
          });
        }
        await store.deleteUser(req.params.id);
        return res.json({ ok: true });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
