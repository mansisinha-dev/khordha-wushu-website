process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, before, describe, it } from "node:test";
import { ADMIN_DEFAULT_PERMISSIONS } from "../src/constants/permissions.js";
import { createApp } from "../src/app.js";
import { hashPassword, verifyPassword } from "../src/utils/password.js";
import { createSessionToken, verifySessionToken } from "../src/utils/token.js";

function createMemoryAuthStore() {
  let seq = 1;
  const users = new Map();
  const roles = new Map();

  const serializeRole = (r, userCount = 0) => ({
    id: r.id,
    name: r.name,
    description: r.description || "",
    permissions: [...r.permissions],
    isActive: r.isActive !== false,
    isSystem: Boolean(r.isSystem),
    userCount,
  });

  const hydrateUser = (u) => ({
    ...u,
    roles: u.roleIds.map((rid) => roles.get(rid)).filter(Boolean),
  });

  const serializeUser = (u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    isActive: u.isActive !== false,
    isPlatformAdmin: Boolean(u.isPlatformAdmin),
    mustChangePassword: Boolean(u.mustChangePassword),
    resetRequestedAt: u.resetRequestedAt || null,
    roles: u.roleIds
      .map((rid) => roles.get(rid))
      .filter(Boolean)
      .map((r) => serializeRole(r)),
  });

  return {
    async findUserByEmail(email) {
      const target = email.toLowerCase().trim();
      const found = Array.from(users.values()).find((u) => u.email === target);
      return found ? hydrateUser(found) : null;
    },
    async findUserById(id) {
      const found = users.get(String(id));
      return found ? hydrateUser(found) : null;
    },
    async listUsers() {
      return Array.from(users.values()).map((u) => serializeUser(u));
    },
    async createUser(data) {
      const id = `u-${seq++}`;
      const record = {
        id,
        name: data.name,
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        roleIds: [...(data.roleIds || [])],
        isActive: true,
        isPlatformAdmin: Boolean(data.isPlatformAdmin),
        mustChangePassword: Boolean(data.mustChangePassword),
        sessionVersion: 1,
      };
      users.set(id, record);
      return serializeUser(record);
    },
    async updateUser(id, patch) {
      const cur = users.get(String(id));
      if (!cur) return null;
      if (patch.name !== undefined) cur.name = patch.name;
      if (patch.email !== undefined)
        cur.email = patch.email.toLowerCase().trim();
      if (patch.passwordHash !== undefined) {
        cur.passwordHash = patch.passwordHash;
        cur.resetRequestedAt = null;
        cur.resetOtpHash = null;
        cur.resetOtpExpiresAt = null;
        cur.resetOtpAttempts = 0;
      }
      if (patch.roleIds !== undefined) cur.roleIds = [...patch.roleIds];
      if (patch.isActive !== undefined) cur.isActive = patch.isActive;
      if (patch.mustChangePassword !== undefined)
        cur.mustChangePassword = patch.mustChangePassword;
      if (patch.resetRequestedAt !== undefined)
        cur.resetRequestedAt = patch.resetRequestedAt;
      if (patch.resetOtpHash !== undefined)
        cur.resetOtpHash = patch.resetOtpHash;
      if (patch.resetOtpExpiresAt !== undefined)
        cur.resetOtpExpiresAt = patch.resetOtpExpiresAt;
      if (patch.resetOtpAttempts !== undefined)
        cur.resetOtpAttempts = patch.resetOtpAttempts;
      if (patch.pendingEmail !== undefined)
        cur.pendingEmail = patch.pendingEmail;
      if (patch.pendingEmailOtpHash !== undefined)
        cur.pendingEmailOtpHash = patch.pendingEmailOtpHash;
      if (patch.pendingEmailOtpExpiresAt !== undefined)
        cur.pendingEmailOtpExpiresAt = patch.pendingEmailOtpExpiresAt;
      if (patch.pendingEmailOtpAttempts !== undefined)
        cur.pendingEmailOtpAttempts = patch.pendingEmailOtpAttempts;
      if (patch.bumpSessionVersion) {
        cur.sessionVersion = (cur.sessionVersion ?? 1) + 1;
      } else if (patch.sessionVersion !== undefined) {
        cur.sessionVersion = patch.sessionVersion;
      }
      return serializeUser(cur);
    },
    async deleteUser(id) {
      return users.delete(String(id));
    },
    async consumeOtpAttempt(id, kind, maxAttempts = 5) {
      const cur = users.get(String(id));
      if (!cur || cur.isActive === false) return null;
      const isReset = kind === "reset";
      const hashField = isReset ? "resetOtpHash" : "pendingEmailOtpHash";
      const expField = isReset
        ? "resetOtpExpiresAt"
        : "pendingEmailOtpExpiresAt";
      const attField = isReset ? "resetOtpAttempts" : "pendingEmailOtpAttempts";
      const expTime = cur[expField] ? new Date(cur[expField]).getTime() : 0;
      if (!cur[hashField] || expTime <= Date.now()) return null;
      if ((cur[attField] || 0) >= maxAttempts) return null;
      cur[attField] = (cur[attField] || 0) + 1;
      return { ...cur };
    },
    async findRoleById(id) {
      const r = roles.get(String(id));
      if (!r) return null;
      const count = Array.from(users.values()).filter((u) =>
        u.roleIds.includes(r.id),
      ).length;
      return serializeRole(r, count);
    },
    async findRolesByIds(ids) {
      return (ids || [])
        .map((id) => roles.get(String(id)))
        .filter(Boolean)
        .map((r) => serializeRole(r));
    },
    async findRoleByName(name) {
      const r = Array.from(roles.values()).find((x) => x.name === name);
      return r ? serializeRole(r) : null;
    },
    async listRoles() {
      return Array.from(roles.values()).map((r) => {
        const count = Array.from(users.values()).filter((u) =>
          u.roleIds.includes(r.id),
        ).length;
        return serializeRole(r, count);
      });
    },
    async createRole(data) {
      const id = `r-${seq++}`;
      const record = {
        id,
        name: data.name,
        description: data.description || "",
        permissions: [...new Set(data.permissions || [])],
        isActive: true,
        isSystem: Boolean(data.isSystem),
      };
      roles.set(id, record);
      return serializeRole(record, 0);
    },
    async updateRole(id, patch) {
      const cur = roles.get(String(id));
      if (!cur) return null;
      if (patch.name !== undefined) cur.name = patch.name;
      if (patch.description !== undefined) cur.description = patch.description;
      if (patch.permissions !== undefined)
        cur.permissions = [...new Set(patch.permissions)];
      if (patch.isActive !== undefined) cur.isActive = patch.isActive;
      return this.findRoleById(id);
    },
    async deleteRole(id) {
      return roles.delete(String(id));
    },
    serializeUser,
    serializeRole,
  };
}

async function jsonReq(baseUrl, path, { method = "GET", body, cookie } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  const rawSetCookie = res.headers.get("set-cookie");
  const cookiePair = rawSetCookie ? rawSetCookie.split(";")[0] : "";
  return {
    status: res.status,
    data,
    cookiePair,
    setCookie: rawSetCookie || "",
  };
}

describe("Password hashing and session tokens", () => {
  it("hashes passwords with scrypt and rejects tampered/expired tokens", async () => {
    const hashed = await hashPassword("PassWord123");
    assert.equal(await verifyPassword("PassWord123", hashed), true);
    assert.equal(await verifyPassword("WrongPass123", hashed), false);

    const token = createSessionToken("user-1", 60_000);
    assert.equal(verifySessionToken(token)?.sub, "user-1");
    assert.equal(verifySessionToken(`${token}tampered`), null);
    assert.equal(verifySessionToken(createSessionToken("user-1", -1000)), null);
  });
});

describe("Auth, Platform Admin protection, Roles and Permissions RBAC", () => {
  let server;
  let baseUrl;
  let store;
  let platformCookie;
  let platformId;
  let adminCookie;
  let adminId;
  let mediaCookie;
  let mediaId;
  let adminRoleId;
  let mediaRoleId;

  before(async () => {
    store = createMemoryAuthStore();
    const adminRole = await store.createRole({
      name: "Association Admin",
      description: "Full district access except settings",
      permissions: ADMIN_DEFAULT_PERMISSIONS,
      isSystem: true,
    });
    adminRoleId = adminRole.id;

    const mediaRole = await store.createRole({
      name: "Media Volunteer",
      description: "Gallery photo uploader",
      permissions: [
        "gallery.albums.view",
        "gallery.photos.view",
        "gallery.photos.create",
        "gallery.photos.edit",
      ],
    });
    mediaRoleId = mediaRole.id;

    const pUser = await store.createUser({
      name: "Platform Root",
      email: "platform@example.com",
      passwordHash: await hashPassword("PlatformPass1"),
      isPlatformAdmin: true,
    });
    platformId = pUser.id;

    const aUser = await store.createUser({
      name: "Secretary Admin",
      email: "secretary@example.com",
      passwordHash: await hashPassword("AdminPass123"),
      roleIds: [adminRoleId],
    });
    adminId = aUser.id;

    const mUser = await store.createUser({
      name: "Photo Helper",
      email: "media@example.com",
      passwordHash: await hashPassword("MediaPass123"),
      roleIds: [mediaRoleId],
    });
    mediaId = mUser.id;

    const app = createApp({
      store,
      auditStore: {
        logs: [],
        async record(entry) {
          this.logs.unshift({ id: `a-${this.logs.length + 1}`, ...entry });
        },
        async list() {
          return this.logs;
        },
      },
      loginLimiter: (_req, _res, next) => next(),
    });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const pRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "platform@example.com", password: "PlatformPass1" },
    });
    assert.equal(pRes.status, 200);
    assert.match(pRes.setCookie, /HttpOnly/i);
    platformCookie = pRes.cookiePair;

    const aRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "secretary@example.com", password: "AdminPass123" },
    });
    assert.equal(aRes.status, 200);
    adminCookie = aRes.cookiePair;

    const mRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "media@example.com", password: "MediaPass123" },
    });
    assert.equal(mRes.status, 200);
    mediaCookie = mRes.cookiePair;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("blocks unauthenticated and unauthorized direct API calls with 401/403", async () => {
    const unauth = await jsonReq(baseUrl, "/api/users");
    assert.equal(unauth.status, 401);

    const mediaUsers = await jsonReq(baseUrl, "/api/users", {
      cookie: mediaCookie,
    });
    assert.equal(mediaUsers.status, 403);

    const mediaRoles = await jsonReq(baseUrl, "/api/roles", {
      cookie: mediaCookie,
    });
    assert.equal(mediaRoles.status, 403);
  });

  it("prevents privilege escalation when creating roles or setting platform admin", async () => {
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

  it("protects Platform Admin and blocks self-lockout and deleting assigned roles", async () => {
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

    const deleteAssignedRole = await jsonReq(
      baseUrl,
      `/api/roles/${mediaRoleId}`,
      { method: "DELETE", cookie: adminCookie },
    );
    assert.equal(deleteAssignedRole.status, 409);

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

  it("logs forgot-password requests safely without user enumeration", async () => {
    const unknownRes = await jsonReq(baseUrl, "/api/auth/forgot-password", {
      method: "POST",
      body: { email: "nobody@example.com" },
    });
    assert.equal(unknownRes.status, 200);

    const knownRes = await jsonReq(baseUrl, "/api/auth/forgot-password", {
      method: "POST",
      body: { email: "secretary@example.com" },
    });
    assert.equal(knownRes.status, 200);
    assert.deepEqual(unknownRes.data, knownRes.data);
    assert.equal("emailSent" in knownRes.data, false);
    assert.equal(JSON.stringify(knownRes.data).includes(".env"), false);
    const updatedUser = await store.findUserById(adminId);
    assert.ok(updatedUser.resetRequestedAt);
    assert.ok(updatedUser.resetOtpHash);

    const badOtp = await jsonReq(baseUrl, "/api/auth/reset-password-otp", {
      method: "POST",
      body: {
        email: "secretary@example.com",
        otp: "000000",
        newPassword: "NewAdminPass1",
      },
    });
    assert.equal(badOtp.status, 400);

    const validOtp = "654321";
    await store.updateUser(adminId, {
      resetOtpHash: createHash("sha256").update(validOtp).digest("hex"),
      resetOtpExpiresAt: new Date(Date.now() + 60_000),
    });
    const resetOk = await jsonReq(baseUrl, "/api/auth/reset-password-otp", {
      method: "POST",
      body: {
        email: "secretary@example.com",
        otp: validOtp,
        newPassword: "NewAdminPass1",
      },
    });
    assert.equal(resetOk.status, 200);

    const oldAdminAfterReset = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: adminCookie,
    });
    assert.equal(oldAdminAfterReset.status, 401);

    const loginNew = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "secretary@example.com", password: "NewAdminPass1" },
    });
    assert.equal(loginNew.status, 200);
    adminCookie = loginNew.cookiePair;

    const restoreOrig = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "secretary@example.com", password: "AdminPass123" },
    });
    assert.equal(restoreOrig.status, 401);
  });

  it("hides higher-privilege users from lower roles and enforces audit permissions", async () => {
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

  it("blocks small role managers from weakening, hiding, renaming system/stronger roles or locking out last admin", async () => {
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

  it("invalidates old session cookies on sign-out, password change, and admin edits", async () => {
    const targetUser = await store.createUser({
      name: "Session Tester",
      email: "session-test@example.com",
      passwordHash: await hashPassword("SessionPass1"),
      roleIds: [mediaRoleId],
    });
    const login1 = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "session-test@example.com", password: "SessionPass1" },
    });
    assert.equal(login1.status, 200);
    const cookie1 = login1.cookiePair;

    const logoutRes = await jsonReq(baseUrl, "/api/auth/logout", {
      method: "POST",
      cookie: cookie1,
    });
    assert.equal(logoutRes.status, 200);
    const afterLogoutMe = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: cookie1,
    });
    assert.equal(afterLogoutMe.status, 401);

    const login2 = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "session-test@example.com", password: "SessionPass1" },
    });
    const cookie2 = login2.cookiePair;
    const pwdChange = await jsonReq(baseUrl, "/api/auth/password", {
      method: "PATCH",
      cookie: cookie2,
      body: {
        currentPassword: "SessionPass1",
        newPassword: "SessionPass2",
      },
    });
    assert.equal(pwdChange.status, 200);
    const oldAfterPwd = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: cookie2,
    });
    assert.equal(oldAfterPwd.status, 401);

    const login3 = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "session-test@example.com", password: "SessionPass2" },
    });
    const cookie3 = login3.cookiePair;
    const adminEdit = await jsonReq(baseUrl, `/api/users/${targetUser.id}`, {
      method: "PATCH",
      cookie: platformCookie,
      body: { password: "AdminResetPass9" },
    });
    assert.equal(adminEdit.status, 200);
    const oldAfterAdminEdit = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: cookie3,
    });
    assert.equal(oldAfterAdminEdit.status, 401);
  });

  it("enforces mustChangePassword on server until own password is set", async () => {
    await store.createUser({
      name: "Temp Admin",
      email: "temp-admin@example.com",
      passwordHash: await hashPassword("TempPass123"),
      roleIds: [adminRoleId],
      mustChangePassword: true,
    });
    const tempLogin = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "temp-admin@example.com", password: "TempPass123" },
    });
    assert.equal(tempLogin.status, 200);
    const tempCookie = tempLogin.cookiePair;

    const meRes = await jsonReq(baseUrl, "/api/auth/me", {
      cookie: tempCookie,
    });
    assert.equal(meRes.status, 200);

    const blockedCms = await jsonReq(baseUrl, "/api/cms/news", {
      method: "POST",
      cookie: tempCookie,
      body: {
        title: "Premature Post",
        publishedOn: "2026-12-20",
        summary: "Should be blocked",
        body: "Should be blocked by mustChangePassword",
      },
    });
    assert.equal(blockedCms.status, 403);
    assert.equal(blockedCms.data.error, "Please set your own password first");

    const blockedUsers = await jsonReq(baseUrl, "/api/users", {
      cookie: tempCookie,
    });
    assert.equal(blockedUsers.status, 403);

    const changePwd = await jsonReq(baseUrl, "/api/auth/password", {
      method: "PATCH",
      cookie: tempCookie,
      body: {
        currentPassword: "TempPass123",
        newPassword: "OwnStrongPass1",
      },
    });
    assert.equal(changePwd.status, 200);

    const unlockedUsers = await jsonReq(baseUrl, "/api/users", {
      cookie: changePwd.cookiePair,
    });
    assert.equal(unlockedUsers.status, 200);
  });

  it("requires media create/edit permission for /api/media/signature and blocks unsigned prod", async (t) => {
    const noMediaRole = await store.createRole({
      name: "FAQ Reader",
      permissions: ["faqs.presets.view"],
    });
    await store.createUser({
      name: "FAQ Only",
      email: "faqonly@example.com",
      passwordHash: await hashPassword("FaqOnly123"),
      roleIds: [noMediaRole.id],
    });
    const faqLogin = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "faqonly@example.com", password: "FaqOnly123" },
    });
    const faqCookie = faqLogin.cookiePair;

    const deniedImg = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: faqCookie,
      body: { resourceType: "image" },
    });
    assert.equal(deniedImg.status, 403);

    await store.createUser({
      name: "Photo Uploader",
      email: "photo-uploader@example.com",
      passwordHash: await hashPassword("PhotoPass123"),
      roleIds: [mediaRoleId],
      mustChangePassword: false,
    });
    const photoOnlyRes = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "photo-uploader@example.com", password: "PhotoPass123" },
    });
    const photoOnlyCookie = photoOnlyRes.cookiePair;

    const deniedVideo = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: photoOnlyCookie,
      body: { resourceType: "video" },
    });
    assert.equal(deniedVideo.status, 403);

    const badType = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: platformCookie,
      body: { resourceType: "auto" },
    });
    assert.equal(badType.status, 400);

    const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;
    const prevKey = process.env.CLOUDINARY_API_KEY;
    const prevSecret = process.env.CLOUDINARY_API_SECRET;
    const prevPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    t.after(() => {
      process.env.CLOUDINARY_CLOUD_NAME = prevCloud || "";
      process.env.CLOUDINARY_API_KEY = prevKey || "";
      process.env.CLOUDINARY_API_SECRET = prevSecret || "";
      process.env.CLOUDINARY_UPLOAD_PRESET = prevPreset || "";
    });

    process.env.CLOUDINARY_CLOUD_NAME = "khurda-demo";
    process.env.CLOUDINARY_API_KEY = "";
    process.env.CLOUDINARY_API_SECRET = "";
    process.env.CLOUDINARY_UPLOAD_PRESET = "unsigned-preset";
    const unsignedBlocked = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: photoOnlyCookie,
      body: { resourceType: "image" },
    });
    assert.equal(unsignedBlocked.status, 200);
    assert.equal(unsignedBlocked.data.configured, false);

    process.env.CLOUDINARY_API_KEY = "123456";
    process.env.CLOUDINARY_API_SECRET = "super-secret";
    const signedImg = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: photoOnlyCookie,
      body: { resourceType: "image" },
    });
    assert.equal(signedImg.status, 200);
    assert.equal(signedImg.data.mode, "signed");
    assert.equal(signedImg.data.allowedFormats, "jpg,jpeg,png,webp,avif");
    assert.equal(signedImg.data.uploadPreset, "unsigned-preset");
  });

  it("locks OTP after 5 wrong attempts even from fresh IPs", async () => {
    const validOtp = "778899";
    await store.updateUser(adminId, {
      resetOtpHash: createHash("sha256").update(validOtp).digest("hex"),
      resetOtpExpiresAt: new Date(Date.now() + 60_000),
      resetOtpAttempts: 0,
    });
    for (let i = 0; i < 5; i++) {
      const res = await jsonReq(baseUrl, "/api/auth/reset-password-otp", {
        method: "POST",
        body: {
          email: "secretary@example.com",
          otp: `00000${i}`,
          newPassword: "NewAdminPass2",
        },
      });
      assert.equal(res.status, i === 4 ? 429 : 400);
    }
    const sixthValid = await jsonReq(baseUrl, "/api/auth/reset-password-otp", {
      method: "POST",
      body: {
        email: "secretary@example.com",
        otp: validOtp,
        newPassword: "NewAdminPass2",
      },
    });
    assert.equal(sixthValid.status, 429);
  });

  it("gives identical replies on forgot-password and email-otp even when SMTP fails", async (t) => {
    const prevEnv = {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
    };
    const origErr = console.error;
    console.error = () => {};
    t.after(() => {
      console.error = origErr;
      process.env.SMTP_USER = prevEnv.user || "";
      process.env.SMTP_PASS = prevEnv.pass || "";
      process.env.SMTP_HOST = prevEnv.host || "";
      process.env.SMTP_PORT = prevEnv.port || "";
    });

    process.env.SMTP_USER = "sender@example.com";
    process.env.SMTP_PASS = "bad-app-password";
    process.env.SMTP_HOST = "127.0.0.1";
    process.env.SMTP_PORT = "1";

    const unknownReset = await jsonReq(baseUrl, "/api/auth/forgot-password", {
      method: "POST",
      body: { email: "missing-user@example.com" },
    });
    const knownReset = await jsonReq(baseUrl, "/api/auth/forgot-password", {
      method: "POST",
      body: { email: "secretary@example.com" },
    });
    assert.equal(unknownReset.status, 200);
    assert.equal(knownReset.status, 200);
    assert.deepEqual(unknownReset.data, knownReset.data);

    const takenEmailOtp = await jsonReq(baseUrl, "/api/auth/email-otp", {
      method: "POST",
      cookie: adminCookie,
      body: { newEmail: "platform@example.com" },
    });
    const freeEmailOtp = await jsonReq(baseUrl, "/api/auth/email-otp", {
      method: "POST",
      cookie: adminCookie,
      body: { newEmail: "brand-new-admin@example.com" },
    });
    assert.equal(takenEmailOtp.status, 200);
    assert.equal(freeEmailOtp.status, 200);
    assert.deepEqual(takenEmailOtp.data, freeEmailOtp.data);
  });

  it("blocks changing own email via /api/users/:id and directs user to My Account", async () => {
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
      auditStore: {
        async record() {},
        async list() {
          return [];
        },
      },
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

  it("holds 5-try OTP lock atomically when 20 wrong guesses arrive at once", async () => {
    const validOtp = "556677";
    await store.updateUser(adminId, {
      resetOtpHash: createHash("sha256").update(validOtp).digest("hex"),
      resetOtpExpiresAt: new Date(Date.now() + 60_000),
      resetOtpAttempts: 0,
    });

    const origConsume = store.consumeOtpAttempt.bind(store);
    let checked = 0;
    store.consumeOtpAttempt = async (id, kind, maxAttempts) => {
      const claimed = await origConsume(id, kind, maxAttempts);
      if (claimed) checked += 1;
      return claimed;
    };

    try {
      const concurrent = await Promise.all(
        Array.from({ length: 20 }, (_, i) =>
          jsonReq(baseUrl, "/api/auth/reset-password-otp", {
            method: "POST",
            body: {
              email: "secretary@example.com",
              otp: String(100000 + i),
              newPassword: "ConcurrentPass1",
            },
          }),
        ),
      );
      assert.equal(checked, 5);
      const tooManyCount = concurrent.filter((r) => r.status === 429).length;
      assert.ok(tooManyCount >= 16);

      const validAfterBurst = await jsonReq(
        baseUrl,
        "/api/auth/reset-password-otp",
        {
          method: "POST",
          body: {
            email: "secretary@example.com",
            otp: validOtp,
            newPassword: "ConcurrentPass1",
          },
        },
      );
      assert.notEqual(validAfterBurst.status, 200);

      await store.updateUser(adminId, {
        pendingEmail: "new-sec@example.com",
        pendingEmailOtpHash: createHash("sha256")
          .update("112233")
          .digest("hex"),
        pendingEmailOtpExpiresAt: new Date(Date.now() + 60_000),
        pendingEmailOtpAttempts: 0,
      });
      checked = 0;
      const emailBurst = await Promise.all(
        Array.from({ length: 20 }, (_, i) =>
          jsonReq(baseUrl, "/api/auth/verify-email-otp", {
            method: "POST",
            cookie: adminCookie,
            body: {
              newEmail: "new-sec@example.com",
              otp: String(200000 + i),
            },
          }),
        ),
      );
      assert.equal(checked, 5);
      assert.ok(emailBurst.filter((r) => r.status === 429).length >= 16);
    } finally {
      store.consumeOtpAttempt = origConsume;
    }
  });
});
