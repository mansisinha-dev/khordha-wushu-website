process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.js";
import { hashPassword } from "../src/utils/password.js";
import {
  createMemoryAuditStore,
  createMemoryAuthStore,
  jsonReq,
  startRbacTestHarness,
} from "./helpers/memoryStores.js";

describe("Users API and RBAC protection", () => {
  let ctx;

  before(async () => {
    ctx = await startRbacTestHarness();
  });

  after(async () => {
    await ctx.close();
  });

  it("blocks unauthenticated and unauthorized direct API calls with 401/403", async () => {
    const { baseUrl, mediaCookie } = ctx;
    const unauth = await jsonReq(baseUrl, "/api/users");
    assert.equal(unauth.status, 401);

    const mediaUsers = await jsonReq(baseUrl, "/api/users", {
      cookie: mediaCookie,
    });
    assert.equal(mediaUsers.status, 403);
  });

  it("protects Platform Admin, blocks self-delete, and revokes toggled accounts", async () => {
    const {
      baseUrl,
      platformId,
      adminId,
      mediaId,
      adminCookie,
      mediaCookie,
      platformCookie,
    } = ctx;
    const editPlatform = await jsonReq(baseUrl, `/api/users/${platformId}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { name: "Hacked" },
    });
    assert.equal(editPlatform.status, 403);

    const disablePlatform = await jsonReq(
      baseUrl,
      `/api/users/${platformId}/toggle`,
      { method: "PATCH", cookie: adminCookie },
    );
    assert.equal(disablePlatform.status, 403);

    const deleteSelf = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "DELETE",
      cookie: adminCookie,
    });
    assert.equal(deleteSelf.status, 400);

    const disableMedia = await jsonReq(
      baseUrl,
      `/api/users/${mediaId}/toggle`,
      { method: "PATCH", cookie: adminCookie },
    );
    assert.equal(disableMedia.status, 200);
    assert.equal(disableMedia.data.user.isActive, false);

    const blockedMe = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: mediaCookie,
    });
    assert.equal(blockedMe.status, 403);

    const pMe = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: platformCookie,
    });
    assert.equal(pMe.status, 200);
    assert.equal(pMe.data.user.permissions.includes("global.look.edit"), true);
  });

  it("hides higher-privilege users from lower roles and enforces audit permissions", async () => {
    const { baseUrl, adminCookie, mediaCookie } = ctx;
    const adminList = await jsonReq(baseUrl, "/api/users", {
      cookie: adminCookie,
    });
    assert.equal(adminList.status, 200);
    assert.equal(
      adminList.data.users.some((u) => u.isPlatformAdmin),
      false,
    );

    const auditDenied = await jsonReq(baseUrl, "/api/audit", {
      cookie: mediaCookie,
    });
    assert.equal(auditDenied.status, 403);

    const auditOk = await jsonReq(baseUrl, "/api/audit", {
      cookie: adminCookie,
    });
    assert.equal(auditOk.status, 200);
    assert.ok(Array.isArray(auditOk.data.logs));
  });

  it("blocks Office Helper (edit/delete users only) from taking over Association Admin", async () => {
    const { baseUrl, store, adminId } = ctx;
    const helperRole = await store.createRole({
      name: "Office Helper",
      permissions: [
        "admin.users.view",
        "admin.users.edit",
        "admin.users.hide",
        "admin.users.delete",
      ],
    });
    await store.createUser({
      name: "Office Clerk",
      email: "clerk@example.com",
      passwordHash: await hashPassword("ClerkPass123"),
      roleIds: [helperRole.id],
    });
    const clerkRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "clerk@example.com", password: "ClerkPass123" },
    });
    assert.equal(clerkRes.status, 200);
    const clerkCookie = clerkRes.cookiePair;

    const listRes = await jsonReq(baseUrl, "/api/users", {
      cookie: clerkCookie,
    });
    assert.equal(listRes.status, 200);
    assert.equal(
      listRes.data.users.some((u) => u.id === adminId || u.isPlatformAdmin),
      false,
    );

    const setPwdRes = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "PATCH",
      cookie: clerkCookie,
      body: { password: "TakenOver123" },
    });
    assert.equal(setPwdRes.status, 403);

    const setEmailRes = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "PATCH",
      cookie: clerkCookie,
      body: { email: "clerk-hijack@example.com" },
    });
    assert.equal(setEmailRes.status, 403);

    const toggleAdminRes = await jsonReq(
      baseUrl,
      `/api/users/${adminId}/toggle`,
      { method: "PATCH", cookie: clerkCookie },
    );
    assert.equal(toggleAdminRes.status, 403);

    const deleteAdminRes = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "DELETE",
      cookie: clerkCookie,
    });
    assert.equal(deleteAdminRes.status, 403);
  });

  it("blocks changing own email via /api/users/:id and directs user to My Account", async () => {
    const { baseUrl, adminId, adminCookie } = ctx;
    const selfEmailEdit = await jsonReq(baseUrl, `/api/users/${adminId}`, {
      method: "PATCH",
      cookie: adminCookie,
      body: { email: "self-bypass@example.com" },
    });
    assert.equal(selfEmailEdit.status, 400);
    assert.match(selfEmailEdit.data.error, /My Account/i);
  });

  it("lets Platform Admin manage volunteer roles and accounts on a fresh site with zero district admins", async (t) => {
    const freshStore = createMemoryAuthStore();
    const writerRole = await freshStore.createRole({
      name: "News Writer",
      permissions: ["news.articles.view", "news.articles.create"],
    });
    const extraRole = await freshStore.createRole({
      name: "Gallery Viewer",
      permissions: ["gallery.photos.view"],
    });
    await freshStore.createUser({
      name: "Platform Root",
      email: "root@fresh.test",
      passwordHash: await hashPassword("RootPass123"),
      isPlatformAdmin: true,
    });
    const volUser = await freshStore.createUser({
      name: "Volunteer",
      email: "vol@fresh.test",
      passwordHash: await hashPassword("VolPass123"),
      roleIds: [writerRole.id],
    });
    const freshApp = createApp({
      store: freshStore,
      auditStore: createMemoryAuditStore(),
      loginLimiter: (_req, _res, next) => next(),
    });
    const freshServer = await new Promise((resolve) => {
      const s = freshApp.listen(0, () => resolve(s));
    });
    t.after(() => freshServer.close());
    const freshUrl = `http://127.0.0.1:${freshServer.address().port}`;

    const rootLogin = await jsonReq(freshUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "root@fresh.test", password: "RootPass123" },
    });
    const rootCookie = rootLogin.cookiePair;

    const editRole = await jsonReq(freshUrl, `/api/roles/${writerRole.id}`, {
      method: "PATCH",
      cookie: rootCookie,
      body: { permissions: ["news.articles.view", "news.articles.edit"] },
    });
    assert.equal(editRole.status, 200);

    const toggleVol = await jsonReq(
      freshUrl,
      `/api/users/${volUser.id}/toggle`,
      { method: "PATCH", cookie: rootCookie },
    );
    assert.equal(toggleVol.status, 200);

    const changeVolRole = await jsonReq(freshUrl, `/api/users/${volUser.id}`, {
      method: "PATCH",
      cookie: rootCookie,
      body: { roleIds: [extraRole.id] },
    });
    assert.equal(changeVolRole.status, 200);

    const delVol = await jsonReq(freshUrl, `/api/users/${volUser.id}`, {
      method: "DELETE",
      cookie: rootCookie,
    });
    assert.equal(delVol.status, 200);
  });
});
