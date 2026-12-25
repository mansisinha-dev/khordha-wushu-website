import { resolveEffectivePermissions } from "../middleware/auth.js";

export function canManageRole(actor, role) {
  if (actor?.isPlatformAdmin) return true;
  if (!role || role.isSystem) return false;
  const actorSet = new Set(actor?.permissions || []);
  return (role.permissions || []).every((code) => actorSet.has(code));
}

export async function hasRemainingDistrictAdmin(
  store,
  { updatedUser, deletedUserId, updatedRole, deletedRoleId } = {},
) {
  const users = await store.listUsers();
  for (const user of users) {
    const uid = String(user.id);
    if (deletedUserId && uid === String(deletedUserId)) continue;
    const candidate =
      updatedUser && uid === String(updatedUser.id) ? updatedUser : user;
    if (candidate.isPlatformAdmin || candidate.isActive === false) continue;

    let nextRoles = candidate.roles || [];
    if (deletedRoleId) {
      nextRoles = nextRoles.filter(
        (r) => String(r.id) !== String(deletedRoleId),
      );
    }
    if (updatedRole) {
      nextRoles = nextRoles.map((r) =>
        String(r.id) === String(updatedRole.id) ? updatedRole : r,
      );
    }
    const perms = resolveEffectivePermissions({
      ...candidate,
      roles: nextRoles,
    });
    if (
      perms.includes("admin.users.edit") &&
      perms.includes("admin.roles.edit")
    ) {
      return true;
    }
  }
  return false;
}
