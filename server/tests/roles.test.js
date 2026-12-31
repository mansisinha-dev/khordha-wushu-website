process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { ADMIN_DEFAULT_PERMISSIONS } from "../src/constants/permissions.js";
import { hashPassword } from "../src/utils/password.js";
import { jsonReq, startRbacTestHarness } from "./helpers/memoryStores.js";

describe("Roles API and permission escalation protection", () => {
  let ctx;

  before(async () => {
    ctx = await startRbacTestHarness();
  });

  after(async () => {
    await ctx.close();
  });

  it("blocks unauthorized access to /api/roles and prevents deleting assigned roles", async () => {
    const { baseUrl, mediaCookie, adminCookie, mediaRoleId } = ctx;
    const mediaRoles = await jsonReq(baseUrl, "/api/roles", {
      cookie: mediaCookie,
    });
    assert.equal(mediaRoles.status, 403);

    const deleteAssignedRole = await jsonReq(
      baseUrl,
      `/api/roles/${mediaRoleId}`,
      { method: "DELETE", cookie: adminCookie },
    );
    assert.equal(deleteAssignedRole.status, 409);
  });

  it("prevents privilege escalation when creating roles or setting platform admin", async () => {
    const { baseUrl, adminCookie } = ctx;
    const escalateRole = await jsonReq(baseUrl, "/api/roles", {
      method: "POST",
      cookie: adminCookie,
      body: {
        name: "Fake Platform",
        permissions: ["global.look.edit"],
      },
    });
    assert.equal(escalateRole.status, 403);

    const escalateUser = await jsonReq(baseUrl, "/api/users", {
      method: "POST",
      cookie: adminCookie,
      body: {
        name: "Rogue",
        email: "rogue@example.com",
        password: "Password123",
        roleIds: [],
        isPlatformAdmin: true,
      },
    });
    assert.equal(escalateUser.status, 403);
  });

  it("blocks small role managers from weakening, hiding, renaming system/stronger roles or locking out last admin", async () => {
    const { baseUrl, store, adminRoleId, mediaRoleId, adminId, adminCookie } =
      ctx;
    const roleHelper = await store.createRole({
      name: "Role Helper",
      permissions: [
        "admin.roles.view",
        "admin.roles.edit",
        "admin.roles.hide",
        "admin.roles.delete",
      ],
    });
    await store.createUser({
      name: "Role Clerk",
      email: "roleclerk@example.com",
      passwordHash: await hashPassword("RoleClerk123"),
      roleIds: [roleHelper.id],
    });
    const customStrongRole = await store.createRole({
      name: "News & User Lead",
      permissions: ["news.articles.edit", "admin.users.view"],
    });

    const helperRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "roleclerk@example.com", password: "RoleClerk123" },
    });
    const helperCookie = helperRes.cookiePair;

    const cutPerms = await jsonReq(baseUrl, `/api/roles/${adminRoleId}`, {
      method: "PATCH",
      cookie: helperCookie,
      body: { permissions: ["admin.roles.view"] },
    });
    assert.equal(cutPerms.status, 403);

    const hideSystem = await jsonReq(
      baseUrl,
      `/api/roles/${adminRoleId}/toggle`,
      { method: "PATCH", cookie: helperCookie },
    );
    assert.equal(hideSystem.status, 403);

    const renameSystem = await jsonReq(baseUrl, `/api/roles/${adminRoleId}`, {
      method: "PATCH",
      cookie: helperCookie,
      body: { name: "Hijacked Role" },
    });
    assert.equal(renameSystem.status, 403);

    const deleteCustomStrong = await jsonReq(
      baseUrl,
      `/api/roles/${customStrongRole.id}`,
      { method: "DELETE", cookie: helperCookie },
    );
    assert.equal(deleteCustomStrong.status, 403);

    const lockoutToggleSystem = await jsonReq(
      baseUrl,
      `/api/roles/${adminRoleId}/toggle`,
      { method: "PATCH", cookie: adminCookie },
    );
    assert.equal(lockoutToggleSystem.status, 403);

    const lockoutUserRoles = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { roleIds: [mediaRoleId] },
    });
    assert.equal(lockoutUserRoles.status, 400);

    const adminRoleAfter = await store.findRoleById(adminRoleId);
    assert.equal(
      adminRoleAfter.permissions.length,
      ADMIN_DEFAULT_PERMISSIONS.length,
    );
  });
});
