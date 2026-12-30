import { resolveEffectivePermissions } from "../middleware/auth.js";
import { preservesDistrictAdmin } from "../utils/adminSafety.js";
import { httpError } from "../utils/httpError.js";
import { hashPassword } from "../utils/password.js";
import { safeRecordAudit } from "./auditService.js";

function validateAssignableRoles(auth, roles) {
  if (auth.isPlatformAdmin) return;
  const callerSet = new Set(auth.permissions || []);
  for (const role of roles) {
    const extra = (role.permissions || []).filter((p) => !callerSet.has(p));
    if (extra.length > 0) {
      throw httpError(
        403,
        `Cannot assign role "${role.name}" with permissions you do not hold`,
      );
    }
  }
}

export function canManageUser(actor, target) {
  if (actor?.isPlatformAdmin) return true;
  if (!target || target.isPlatformAdmin) return false;
  const actorSet = new Set(actor?.permissions || []);
  const targetPerms = resolveEffectivePermissions({
    ...target,
    isActive: true,
  });
  return targetPerms.every((perm) => actorSet.has(perm));
}

async function resolveAndValidateRoles(store, actor, roleIds) {
  const resolvedRoles = await store.findRolesByIds(roleIds);
  if (resolvedRoles.length !== roleIds.length) {
    throw httpError(400, "One or more selected roles do not exist");
  }
  validateAssignableRoles(actor, resolvedRoles);
  return resolvedRoles;
}

export async function listManageableUsers(store, actor) {
  const allUsers = await store.listUsers();
  return allUsers.filter((u) => canManageUser(actor, u));
}

export async function createUserAccount(store, auditStore, actor, payload) {
  const {
    name,
    email,
    password,
    roleIds,
    isPlatformAdmin,
    mustChangePassword,
  } = payload;

  if (isPlatformAdmin && !actor.isPlatformAdmin) {
    throw httpError(
      403,
      "Only a Platform Admin can create another Platform Admin",
    );
  }
  if (await store.findUserByEmail(email)) {
    throw httpError(409, "An account with this email already exists");
  }
  const resolvedRoles = await resolveAndValidateRoles(store, actor, roleIds);
  const passwordHash = await hashPassword(password);
  const user = await store.createUser({
    name,
    email,
    passwordHash,
    roleIds: resolvedRoles.map((r) => r.id),
    isPlatformAdmin: Boolean(isPlatformAdmin && actor.isPlatformAdmin),
    mustChangePassword,
  });
  await safeRecordAudit(auditStore, actor, {
    action: "Created",
    section: "Users",
    target: user.email,
    summary: `Created user account for ${user.name}.`,
  });
  return user;
}

export async function updateUserAccount(
  store,
  auditStore,
  actor,
  targetIdParam,
  payload,
) {
  const target = await store.findUserById(targetIdParam);
  if (!target) throw httpError(404, "User not found");
  if (!canManageUser(actor, target)) {
    throw httpError(
      403,
      "Cannot edit an account with permissions you do not hold",
    );
  }

  const { name, email, password, roleIds, mustChangePassword } = payload;
  const targetId = String(target._id || target.id);
  const emailChanged = Boolean(email && email.toLowerCase() !== target.email);
  if (
    targetId === actor.id &&
    email !== undefined &&
    email.toLowerCase() !== target.email
  ) {
    throw httpError(
      400,
      "Please change your own email from My Account using OTP verification.",
    );
  }
  if (emailChanged) {
    const dup = await store.findUserByEmail(email);
    if (dup && String(dup._id || dup.id) !== targetId) {
      throw httpError(409, "An account with this email already exists");
    }
  }

  let nextRoleIds;
  if (roleIds !== undefined) {
    const resolvedRoles = await resolveAndValidateRoles(store, actor, roleIds);
    nextRoleIds = resolvedRoles.map((r) => r.id);
    if (
      !(await preservesDistrictAdmin(store, actor, {
        updatedUser: { ...target, id: targetId, roles: resolvedRoles },
      }))
    ) {
      throw httpError(
        400,
        "Cannot remove user and role editing access from the last active district administrator",
      );
    }
  }

  const patch = { name, email, roleIds: nextRoleIds, mustChangePassword };
  if (password) {
    patch.passwordHash = await hashPassword(password);
    if (mustChangePassword === undefined) patch.mustChangePassword = true;
  }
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

  const user = await store.updateUser(targetIdParam, patch);
  await safeRecordAudit(auditStore, actor, {
    action: "Updated",
    section: "Users",
    target: user?.email || target.email,
    summary: password
      ? `Updated user details and issued temporary password for ${user?.name || target.name}.`
      : `Updated user account details for ${user?.name || target.name}.`,
  });
  return user;
}

export async function toggleUserAccount(
  store,
  auditStore,
  actor,
  targetIdParam,
) {
  const target = await store.findUserById(targetIdParam);
  if (!target) throw httpError(404, "User not found");
  const targetId = String(target._id || target.id);
  if (targetId === actor.id) {
    throw httpError(400, "Cannot turn off your own active account");
  }
  if (!canManageUser(actor, target)) {
    throw httpError(
      403,
      "Cannot change status for an account with permissions you do not hold",
    );
  }
  if (
    target.isActive !== false &&
    !(await preservesDistrictAdmin(store, actor, {
      updatedUser: { ...target, id: targetId, isActive: false },
    }))
  ) {
    throw httpError(
      400,
      "Cannot turn off the last active district administrator account",
    );
  }
  const user = await store.updateUser(targetIdParam, {
    isActive: target.isActive === false,
    bumpSessionVersion: target.isActive !== false,
  });
  await safeRecordAudit(auditStore, actor, {
    action: user.isActive ? "Activated" : "Deactivated",
    section: "Users",
    target: user.email,
    summary: `${user.isActive ? "Activated" : "Turned off"} account for ${user.name}.`,
  });
  return user;
}

export async function deleteUserAccount(
  store,
  auditStore,
  actor,
  targetIdParam,
) {
  const target = await store.findUserById(targetIdParam);
  if (!target) throw httpError(404, "User not found");
  const targetId = String(target._id || target.id);
  if (targetId === actor.id) {
    throw httpError(400, "Cannot delete your own active account");
  }
  if (!canManageUser(actor, target)) {
    throw httpError(
      403,
      "Cannot delete an account with permissions you do not hold",
    );
  }
  if (
    !(await preservesDistrictAdmin(store, actor, { deletedUserId: targetId }))
  ) {
    throw httpError(
      400,
      "Cannot delete the last active district administrator account",
    );
  }
  await store.deleteUser(targetIdParam);
  await safeRecordAudit(auditStore, actor, {
    action: "Deleted",
    section: "Users",
    target: target.email,
    summary: `Deleted user account ${target.name}.`,
  });
}
