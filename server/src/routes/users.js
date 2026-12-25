import express from "express";
import { resolveEffectivePermissions } from "../middleware/auth.js";
import { safeRecordAudit } from "../services/auditService.js";
import { preservesDistrictAdmin } from "../utils/adminSafety.js";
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

function canManage(actor, target) {
  if (actor?.isPlatformAdmin) return true;
  if (!target || target.isPlatformAdmin) return false;
  const actorSet = new Set(actor?.permissions || []);
  const targetPerms = resolveEffectivePermissions({
    ...target,
    isActive: true,
  });
  return targetPerms.every((perm) => actorSet.has(perm));
}

export function createUsersRouter(store, middleware, auditStore) {
  const router = express.Router();
  router.use(middleware.requireAuth);

  router.get(
    "/",
    middleware.requirePermission("admin.users.view"),
    async (req, res, next) => {
      try {
        const allUsers = await store.listUsers();
        const users = allUsers.filter((u) => canManage(req.auth, u));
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
        if (!canManage(req.auth, target)) {
          return res.status(403).json({
            error: "Cannot edit an account with permissions you do not hold",
          });
        }

        const { name, email, password, roleIds, mustChangePassword } =
          req.validatedBody;
        const targetId = String(target._id || target.id);
        if (
          targetId === req.auth.id &&
          email !== undefined &&
          email.toLowerCase() !== target.email
        ) {
          return res.status(400).json({
            error:
              "Please change your own email from My Account using OTP verification.",
          });
        }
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
          if (
            !(await preservesDistrictAdmin(store, req.auth, {
              updatedUser: {
                ...target,
                id: targetId,
                roles: resolvedRoles,
              },
            }))
          ) {
            return res.status(400).json({
              error:
                "Cannot remove user and role editing access from the last active district administrator",
            });
          }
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
        const emailChanged = Boolean(
          email && email.toLowerCase() !== target.email,
        );
        const prevRoleIds = (target.roles || [])
          .map((r) => String(r.id))
          .sort()
          .join(",");
        const nextRoleKey =
          nextRoleIds !== undefined
            ? [...nextRoleIds].map(String).sort().join(",")
            : prevRoleIds;
        if (password || emailChanged || nextRoleKey !== prevRoleIds) {
          patch.bumpSessionVersion = true;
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
        if (!canManage(req.auth, target)) {
          return res.status(403).json({
            error:
              "Cannot change status for an account with permissions you do not hold",
          });
        }
        if (
          target.isActive !== false &&
          !(await preservesDistrictAdmin(store, req.auth, {
            updatedUser: { ...target, id: targetId, isActive: false },
          }))
        ) {
          return res.status(400).json({
            error:
              "Cannot turn off the last active district administrator account",
          });
        }
        const user = await store.updateUser(req.params.id, {
          isActive: target.isActive === false,
          bumpSessionVersion: target.isActive !== false,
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
        if (!canManage(req.auth, target)) {
          return res.status(403).json({
            error: "Cannot delete an account with permissions you do not hold",
          });
        }
        if (
          !(await preservesDistrictAdmin(store, req.auth, {
            deletedUserId: targetId,
          }))
        ) {
          return res.status(400).json({
            error:
              "Cannot delete the last active district administrator account",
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
