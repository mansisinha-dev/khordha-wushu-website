import express from "express";
import { resolveEffectivePermissions } from "../middleware/auth.js";
import { safeRecordAudit } from "../services/auditService.js";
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

function getUserRank(u) {
  if (u?.isPlatformAdmin) return 3;
  const perms = Array.isArray(u?.permissions)
    ? u.permissions
    : resolveEffectivePermissions(u || {});
  const isAssocAdmin =
    perms.some(
      (p) => p.startsWith("admin.users.") || p.startsWith("admin.roles."),
    ) || (u?.roles || []).some((r) => /association admin/i.test(r?.name || ""));
  return isAssocAdmin ? 2 : 1;
}

export function createUsersRouter(store, middleware, auditStore) {
  const router = express.Router();
  router.use(middleware.requireAuth);

  router.get(
    "/",
    middleware.requirePermission("admin.users.view"),
    async (req, res, next) => {
      try {
        const callerRank = getUserRank(req.auth);
        const allUsers = await store.listUsers();
        const users = req.auth.isPlatformAdmin
          ? allUsers
          : allUsers.filter((u) => getUserRank(u) <= callerRank);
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
        await safeRecordAudit(auditStore, req.auth, {
          action: "Created",
          section: "Users",
          target: user.email,
          summary: `Created user account for ${user.name}.`,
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
        if (
          (target.isPlatformAdmin && !req.auth.isPlatformAdmin) ||
          (!req.auth.isPlatformAdmin &&
            getUserRank(target) > getUserRank(req.auth))
        ) {
          return res.status(403).json({
            error: "Cannot edit an account with higher privileges than yours",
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
        await safeRecordAudit(auditStore, req.auth, {
          action: "Updated",
          section: "Users",
          target: user?.email || target.email,
          summary: password
            ? `Updated user details and issued temporary password for ${user?.name || target.name}.`
            : `Updated user account details for ${user?.name || target.name}.`,
        });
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
        if (
          target.isPlatformAdmin ||
          (!req.auth.isPlatformAdmin &&
            getUserRank(target) > getUserRank(req.auth))
        ) {
          return res.status(403).json({
            error: "Cannot change status for this higher-privilege account",
          });
        }
        const user = await store.updateUser(req.params.id, {
          isActive: target.isActive === false,
        });
        await safeRecordAudit(auditStore, req.auth, {
          action: user.isActive ? "Activated" : "Deactivated",
          section: "Users",
          target: user.email,
          summary: `${user.isActive ? "Activated" : "Turned off"} account for ${user.name}.`,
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
        if (
          target.isPlatformAdmin ||
          (!req.auth.isPlatformAdmin &&
            getUserRank(target) > getUserRank(req.auth))
        ) {
          return res.status(403).json({
            error: "Cannot delete this higher-privilege account",
          });
        }
        await store.deleteUser(req.params.id);
        await safeRecordAudit(auditStore, req.auth, {
          action: "Deleted",
          section: "Users",
          target: target.email,
          summary: `Deleted user account ${target.name}.`,
        });
        return res.json({ ok: true });
      } catch (err) {
        return next(err);
      }
    },
  );

  return router;
}
