import assert from "node:assert/strict";
import { ADMIN_DEFAULT_PERMISSIONS } from "../../src/constants/permissions.js";
import { createApp } from "../../src/app.js";
import { hashPassword } from "../../src/utils/password.js";

export function createMemoryAuthStore() {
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
      const fields = [
        "name",
        "isActive",
        "mustChangePassword",
        "resetRequestedAt",
        "resetOtpHash",
        "resetOtpExpiresAt",
        "resetOtpAttempts",
        "pendingEmail",
        "pendingEmailOtpHash",
        "pendingEmailOtpExpiresAt",
        "pendingEmailOtpAttempts",
      ];
      for (const f of fields) {
        if (patch[f] !== undefined) cur[f] = patch[f];
      }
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

export function createMemoryCmsStore() {
  let seq = 1;
  const records = new Map();
  const messages = new Map();
  return {
    async listPublicAll() {
      return Array.from(records.values()).filter((r) => r.visible !== false);
    },
    async listByModule(moduleKey) {
      return Array.from(records.values()).filter(
        (r) => r.moduleKey === moduleKey,
      );
    },
    async createRecord(moduleKey, data, displayOrder = 1) {
      const id = `c-${seq++}`;
      const rec = { id, moduleKey, visible: true, displayOrder, ...data };
      records.set(id, rec);
      return rec;
    },
    async updateRecord(moduleKey, id, data, displayOrder) {
      const cur = records.get(id);
      if (!cur || cur.moduleKey !== moduleKey) return null;
      const next = {
        ...cur,
        ...data,
        displayOrder: displayOrder ?? cur.displayOrder,
      };
      records.set(id, next);
      return next;
    },
    async upsertSingleton(moduleKey, data) {
      const existing = Array.from(records.values()).find(
        (r) => r.moduleKey === moduleKey,
      );
      if (existing) return this.updateRecord(moduleKey, existing.id, data);
      return this.createRecord(moduleKey, data, 1);
    },
    async toggleRecordVisibility(moduleKey, id) {
      const cur = records.get(id);
      if (!cur || cur.moduleKey !== moduleKey) return null;
      cur.visible = cur.visible === false;
      return cur;
    },
    async deleteRecord(moduleKey, id) {
      const cur = records.get(id);
      if (!cur || cur.moduleKey !== moduleKey) return false;
      return records.delete(id);
    },
    async createMessage(payload) {
      const id = `m-${seq++}`;
      const msg = { id, createdAt: new Date().toISOString(), ...payload };
      messages.set(id, msg);
      return msg;
    },
    async listMessages(types) {
      return Array.from(messages.values()).filter((m) =>
        types.includes(m.type),
      );
    },
    async findMessageById(id) {
      return messages.get(id) || null;
    },
    async deleteMessage(id) {
      return messages.delete(id);
    },
  };
}

export function createMemoryAuditStore() {
  return {
    logs: [],
    async record(entry) {
      this.logs.unshift({ id: `a-${this.logs.length + 1}`, ...entry });
    },
    async list() {
      return this.logs;
    },
  };
}

export async function jsonReq(
  baseUrl,
  path,
  { method = "GET", body, cookie } = {},
) {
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
    cookie: cookiePair,
    setCookie: rawSetCookie || "",
  };
}

export async function startRbacTestHarness() {
  const store = createMemoryAuthStore();
  const adminRole = await store.createRole({
    name: "Association Admin",
    description: "Full district access except settings",
    permissions: ADMIN_DEFAULT_PERMISSIONS,
    isSystem: true,
  });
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
  const pUser = await store.createUser({
    name: "Platform Root",
    email: "platform@example.com",
    passwordHash: await hashPassword("PlatformPass1"),
    isPlatformAdmin: true,
  });
  const aUser = await store.createUser({
    name: "Secretary Admin",
    email: "secretary@example.com",
    passwordHash: await hashPassword("AdminPass123"),
    roleIds: [adminRole.id],
  });
  const mUser = await store.createUser({
    name: "Photo Helper",
    email: "media@example.com",
    passwordHash: await hashPassword("MediaPass123"),
    roleIds: [mediaRole.id],
  });

  const app = createApp({
    store,
    auditStore: createMemoryAuditStore(),
    loginLimiter: (_req, _res, next) => next(),
  });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const loginCookie = async (email, password) => {
    const res = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    assert.equal(res.status, 200);
    return res;
  };
  const pRes = await loginCookie("platform@example.com", "PlatformPass1");
  assert.match(pRes.setCookie, /HttpOnly/i);
  const aRes = await loginCookie("secretary@example.com", "AdminPass123");
  const mRes = await loginCookie("media@example.com", "MediaPass123");

  return {
    store,
    baseUrl,
    platformCookie: pRes.cookiePair,
    adminCookie: aRes.cookiePair,
    mediaCookie: mRes.cookiePair,
    platformId: pUser.id,
    adminId: aUser.id,
    mediaId: mUser.id,
    adminRoleId: adminRole.id,
    mediaRoleId: mediaRole.id,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}
