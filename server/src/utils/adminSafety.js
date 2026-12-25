import { resolveEffectivePermissions } from "../middleware/auth.js";

export function canManageRole(actor, role) {
  if (actor?.isPlatformAdmin) return true;
  if (!role || role.isSystem) return false;
  const actorSet = new Set(actor?.permissions || []);
  return (role.permissions || []).every((code) => actorSet.has(code));
}

function countActiveDistrictAdmins(users) {
  let count = 0;
  for (const user of users) {
    if (user.isPlatformAdmin || user.isActive === false) continue;
    const perms = resolveEffectivePermissions(user);
    if (
      perms.includes("admin.users.edit") &&
      perms.includes("admin.roles.edit")
    ) {
      count += 1;
    }
  }
  return count;
}

export async function preservesDistrictAdmin(
  store,
  actor,
  { updatedUser, deletedUserId, updatedRole, deletedRoleId } = {},
) {
  if (actor?.isPlatformAdmin) return true;
  const users = await store.listUsers();
  if (countActiveDistrictAdmins(users) === 0) return true;

  const afterUsers = users
    .filter((u) => !(deletedUserId && String(u.id) === String(deletedUserId)))
    .map((user) => {
      const uid = String(user.id);
      const candidate =
        updatedUser && uid === String(updatedUser.id) ? updatedUser : user;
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
      return { ...candidate, roles: nextRoles };
    });

  return countActiveDistrictAdmins(afterUsers) > 0;
}
