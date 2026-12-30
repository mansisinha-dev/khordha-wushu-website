import {
  PLATFORM_ONLY_PERMISSIONS,
  SCREEN_CATALOG,
} from "../constants/permissions.js";
import { canManageRole, preservesDistrictAdmin } from "../utils/adminSafety.js";
import { httpError } from "../utils/httpError.js";
import { safeRecordAudit } from "./auditService.js";

function assertAllowedPermissions(auth, requested) {
  if (auth.isPlatformAdmin) return;
  const callerSet = new Set(auth.permissions || []);
  const disallowed = requested.filter(
    (code) => PLATFORM_ONLY_PERMISSIONS.has(code) || !callerSet.has(code),
  );
  if (disallowed.length > 0) {
    throw httpError(
      403,
      `Cannot grant permissions you do not hold: ${disallowed.join(", ")}`,
    );
  }
}

export async function listRolesWithCatalog(store) {
  const roles = await store.listRoles();
  return { roles, catalog: SCREEN_CATALOG };
}

export async function createRoleRecord(store, auditStore, actor, payload) {
  const { name, description, permissions } = payload;
  assertAllowedPermissions(actor, permissions);
  if (await store.findRoleByName(name)) {
    throw httpError(409, "A role with this name already exists");
  }
  const role = await store.createRole({ name, description, permissions });
  await safeRecordAudit(auditStore, actor, {
    action: "Created",
    section: "Roles & Permissions",
    target: role.name,
    summary: `Created role "${role.name}" with ${permissions.length} permission(s).`,
  });
  return role;
}

export async function updateRoleRecord(store, auditStore, actor, id, payload) {
  const existing = await store.findRoleById(id);
  if (!existing) throw httpError(404, "Role not found");
  if (!canManageRole(actor, existing)) {
    throw httpError(
      403,
      "Cannot edit a system role or a role with permissions you do not hold",
    );
  }
  const { name, description, permissions } = payload;
  if (name && name !== existing.name) {
    const dup = await store.findRoleByName(name);
    if (dup && dup.id !== existing.id) {
      throw httpError(409, "A role with this name already exists");
    }
  }
  if (permissions !== undefined) {
    assertAllowedPermissions(actor, permissions);
    const callerHasRole = (actor.roles || []).some((r) => r.id === existing.id);
    if (
      !actor.isPlatformAdmin &&
      callerHasRole &&
      !permissions.includes("admin.roles.edit")
    ) {
      throw httpError(
        400,
        "Cannot remove admin.roles.edit from your own active role",
      );
    }
    if (
      !(await preservesDistrictAdmin(store, actor, {
        updatedRole: { ...existing, permissions },
      }))
    ) {
      throw httpError(
        400,
        "Cannot leave zero active district administrators with user and role editing access",
      );
    }
  }
  const role = await store.updateRole(id, { name, description, permissions });
  await safeRecordAudit(auditStore, actor, {
    action: "Updated",
    section: "Roles & Permissions",
    target: role?.name || existing.name,
    summary: `Updated role settings for "${role?.name || existing.name}".`,
  });
  return role;
}

export async function toggleRoleRecord(store, auditStore, actor, id) {
  const existing = await store.findRoleById(id);
  if (!existing) throw httpError(404, "Role not found");
  if (!canManageRole(actor, existing)) {
    throw httpError(
      403,
      "Cannot hide or show a system role or a role with permissions you do not hold",
    );
  }
  const callerHasRole = (actor.roles || []).some((r) => r.id === existing.id);
  if (!actor.isPlatformAdmin && callerHasRole && existing.isActive !== false) {
    throw httpError(400, "Cannot turn off a role assigned to your own account");
  }
  if (
    existing.isActive !== false &&
    !(await preservesDistrictAdmin(store, actor, {
      updatedRole: { ...existing, isActive: false },
    }))
  ) {
    throw httpError(
      400,
      "Cannot hide this role because no active district administrator would remain",
    );
  }
  const role = await store.updateRole(id, { isActive: !existing.isActive });
  await safeRecordAudit(auditStore, actor, {
    action: role.isActive ? "Shown" : "Hidden",
    section: "Roles & Permissions",
    target: role.name,
    summary: `${role.isActive ? "Activated" : "Hid"} role "${role.name}".`,
  });
  return role;
}

export async function deleteRoleRecord(store, auditStore, actor, id) {
  const existing = await store.findRoleById(id);
  if (!existing) throw httpError(404, "Role not found");
  if (!canManageRole(actor, existing)) {
    throw httpError(
      403,
      "Cannot delete a system role or a role with permissions you do not hold",
    );
  }
  if (existing.userCount > 0) {
    throw httpError(
      409,
      `${existing.userCount} user(s) still have this role — reassign them before deleting`,
    );
  }
  await store.deleteRole(id);
  await safeRecordAudit(auditStore, actor, {
    action: "Deleted",
    section: "Roles & Permissions",
    target: existing.name,
    summary: `Deleted role "${existing.name}".`,
  });
}
