process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { ADMIN_DEFAULT_PERMISSIONS } from "../src/constants/permissions.js";
import { createApp } from "../src/app.js";
import { VisitorMessage } from "../src/models/VisitorMessage.js";
import { ensureInitialCmsContent } from "../src/seed/seedCmsContent.js";
import { ensureDefaultRolesOnce } from "../src/seed/seedPlatformAdmin.js";
import { hashPassword } from "../src/utils/password.js";

function createMemoryAuthStore() {
  let seq = 1;
  const users = new Map();
  const roles = new Map();
  return {
    async findUserByEmail(email) {
      const u = Array.from(users.values()).find(
        (x) => x.email === email.toLowerCase().trim(),
      );
      return u
        ? { ...u, roles: u.roleIds.map((id) => roles.get(id)).filter(Boolean) }
        : null;
    },
    async findUserById(id) {
      const u = users.get(String(id));
      return u
        ? {
            ...u,
            roles: u.roleIds.map((rid) => roles.get(rid)).filter(Boolean),
          }
        : null;
    },
    async createRole(data) {
      const id = `r-${seq++}`;
      const r = { id, isActive: true, ...data };
      roles.set(id, r);
      return r;
    },
    async createUser(data) {
      const id = `u-${seq++}`;
      const u = { id, isActive: true, roleIds: [], ...data };
      users.set(id, u);
      return u;
    },
    serializeUser: (u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isActive: u.isActive !== false,
      isPlatformAdmin: Boolean(u.isPlatformAdmin),
      roles: [],
    }),
  };
}

function createMemoryCmsStore() {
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

async function reqJson(baseUrl, path, { method = "GET", body, cookie } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  const setCookie = res.headers.get("set-cookie");
  return {
    status: res.status,
    data,
    cookie: setCookie ? setCookie.split(";")[0] : "",
  };
}

describe("Step 6 CMS CRUD, visibility toggle, and Visitor Messages", () => {
  let server;
  let baseUrl;
  let adminCookie;
  let mediaCookie;
  let platformCookie;

  before(async () => {
    const store = createMemoryAuthStore();
    const cmsStore = createMemoryCmsStore();
    const adminRole = await store.createRole({
      name: "Association Admin",
      permissions: ADMIN_DEFAULT_PERMISSIONS,
    });
    const mediaRole = await store.createRole({
      name: "Media Volunteer",
      permissions: [
        "gallery.albums.view",
        "gallery.photos.view",
        "gallery.photos.create",
      ],
    });
    await store.createUser({
      name: "Admin",
      email: "admin@khurda.test",
      passwordHash: await hashPassword("AdminPass123"),
      roleIds: [adminRole.id],
    });
    await store.createUser({
      name: "Media",
      email: "media@khurda.test",
      passwordHash: await hashPassword("MediaPass123"),
      roleIds: [mediaRole.id],
    });
    await store.createUser({
      name: "Platform",
      email: "platform@khurda.test",
      passwordHash: await hashPassword("PlatformPass1"),
      isPlatformAdmin: true,
    });

    const app = createApp({
      store,
      cmsStore,
      loginLimiter: (_req, _res, next) => next(),
      enquiryLimiter: (_req, _res, next) => next(),
    });
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const aRes = await reqJson(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "admin@khurda.test", password: "AdminPass123" },
    });
    adminCookie = aRes.cookie;

    const mRes = await reqJson(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "media@khurda.test", password: "MediaPass123" },
    });
    mediaCookie = mRes.cookiePair || mRes.cookie;

    const pRes = await reqJson(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "platform@khurda.test", password: "PlatformPass1" },
    });
    platformCookie = pRes.cookie;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("enforces 3-part RBAC on CMS modules and hides toggled items from public API", async () => {
    const blockedNews = await reqJson(baseUrl, "/api/cms/news", {
      method: "POST",
      cookie: mediaCookie,
      body: {
        title: "Unauthorized",
        publishedOn: "2026-12-15",
        summary: "Test summary",
        body: "Test body",
      },
    });
    assert.equal(blockedNews.status, 403);

    const blockedSettings = await reqJson(baseUrl, "/api/cms/look", {
      method: "POST",
      cookie: adminCookie,
      body: {
        districtName: "Changed",
        shortName: "KDWA",
        partnerStripPosition: "top",
        footerSummary: "Summary",
      },
    });
    assert.equal(blockedSettings.status, 403);

    const created = await reqJson(baseUrl, "/api/cms/news", {
      method: "POST",
      cookie: adminCookie,
      body: {
        title: "District Selection Camp",
        publishedOn: "2026-12-15",
        image: "/assets/taolu-action.webp",
        summary: "Selection summary text.",
        body: "Full article content.",
      },
    });
    assert.equal(created.status, 201);
    const id = created.data.item.id;

    let pub = await reqJson(baseUrl, "/api/cms/public");
    assert.equal(pub.data.data.news.length, 1);

    const hidden = await reqJson(baseUrl, `/api/cms/news/${id}/toggle`, {
      method: "PATCH",
      cookie: adminCookie,
    });
    assert.equal(hidden.status, 200);
    assert.equal(hidden.data.item.visible, false);

    pub = await reqJson(baseUrl, "/api/cms/public");
    assert.equal(pub.data.data.news.length, 0);
  });

  it("rejects protocol-relative links and foreign Cloudinary hosts in CMS media fields", async (t) => {
    const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;
    process.env.CLOUDINARY_CLOUD_NAME = "khurda-official";
    t.after(() => {
      process.env.CLOUDINARY_CLOUD_NAME = prevCloud || "";
    });

    for (const badImage of [
      "//other-site/x.png",
      "/\\other-site/x.png",
      "https://res.cloudinary.com/attacker-cloud/image/upload/x.png",
    ]) {
      const badRes = await reqJson(baseUrl, "/api/cms/news", {
        method: "POST",
        cookie: adminCookie,
        body: {
          title: "Bad Link Test",
          publishedOn: "2026-12-20",
          image: badImage,
          summary: "Testing bad media link rejection.",
          body: "Should fail schema validation.",
        },
      });
      assert.equal(badRes.status, 400);
    }

    const goodRes = await reqJson(baseUrl, "/api/cms/news", {
      method: "POST",
      cookie: adminCookie,
      body: {
        title: "Valid Cloudinary Image Test",
        publishedOn: "2026-12-20",
        image:
          "https://res.cloudinary.com/khurda-official/image/upload/v1/camp.webp",
        summary: "Testing valid own Cloudinary link.",
        body: "Should pass schema validation cleanly.",
      },
    });
    assert.equal(goodRes.status, 201);
  });

  it("keeps appearance logo and look settings separate without overwriting each other", async () => {
    const saveLogo = await reqJson(baseUrl, "/api/cms/appearance", {
      method: "POST",
      cookie: adminCookie,
      body: {
        districtName: "Khurda District Wushu Association",
        shortName: "KHURDA WUSHU",
        logo: "/assets/custom-emblem.webp",
      },
    });
    assert.equal(saveLogo.status, 200);

    const saveLook = await reqJson(baseUrl, "/api/cms/look", {
      method: "POST",
      cookie: platformCookie,
      body: {
        hideInternational: true,
        rightNote: "Updated by Platform Admin",
      },
    });
    assert.equal(saveLook.status, 200);

    const pub = await reqJson(baseUrl, "/api/cms/public");
    assert.equal(pub.status, 200);
    assert.equal(pub.data.data.appearance.logo, "/assets/custom-emblem.webp");
    assert.equal(pub.data.data.look.hideInternational, true);
    assert.equal(pub.data.data.look.logo, undefined);
  });

  it("stores visitor contact and FAQ messages and enforces inbox permissions", async () => {
    const contactPost = await reqJson(baseUrl, "/api/messages/contact", {
      method: "POST",
      body: {
        topic: "General Inquiry",
        name: "Parent User",
        email: "parent@example.com",
        phone: "9876543210",
        message: "Looking for beginner Taolu class timings.",
      },
    });
    assert.equal(contactPost.status, 201);

    const faqPost = await reqJson(baseUrl, "/api/messages/faq", {
      method: "POST",
      body: { question: "What gear is required for Sanda?" },
    });
    assert.equal(faqPost.status, 201);

    const mediaInbox = await reqJson(baseUrl, "/api/messages", {
      cookie: mediaCookie,
    });
    assert.equal(mediaInbox.status, 403);

    const adminInbox = await reqJson(baseUrl, "/api/messages", {
      cookie: adminCookie,
    });
    assert.equal(adminInbox.status, 200);
    assert.equal(adminInbox.data.messages.length, 2);

    const delRes = await reqJson(
      baseUrl,
      `/api/messages/${adminInbox.data.messages[0].id}`,
      { method: "DELETE", cookie: adminCookie },
    );
    assert.equal(delRes.status, 200);
  });

  it("seeds default roles once without resetting edits and does not re-add deleted sponsors", async () => {
    const fakeRoles = [];
    const fakeMeta = [];
    const fakeRecords = [{ moduleKey: "news", visible: true, data: {} }];
    const RoleModel = {
      async findOne({ name }) {
        return fakeRoles.find((r) => r.name === name) || null;
      },
      async create(doc) {
        const rec = { ...doc };
        fakeRoles.push(rec);
        return rec;
      },
    };
    const SeedMetaModel = {
      async findOne({ key }) {
        return fakeMeta.find((m) => m.key === key) || null;
      },
      async create(doc) {
        const rec = { ...doc };
        fakeMeta.push(rec);
        return rec;
      },
    };
    const RecordModel = {
      async countDocuments() {
        return fakeRecords.length;
      },
    };

    const firstRoles = await ensureDefaultRolesOnce(RoleModel, SeedMetaModel);
    assert.equal(firstRoles, true);
    assert.equal(fakeRoles.length, 2);
    assert.equal(fakeMeta.length, 1);

    fakeRoles[1].name = "Renamed Media Helper";
    fakeRoles[1].permissions = ["gallery.photos.view"];
    const secondRoles = await ensureDefaultRolesOnce(RoleModel, SeedMetaModel);
    assert.equal(secondRoles, false);
    assert.equal(fakeRoles.length, 2);
    assert.equal(fakeRoles[1].name, "Renamed Media Helper");

    const seedRes = await ensureInitialCmsContent(RecordModel);
    assert.equal(seedRes.seededCms, false);
    assert.equal(
      fakeRecords.some((r) => r.moduleKey === "partners"),
      false,
    );

    const indexes = VisitorMessage.schema.indexes();
    const ttlIndex = indexes.find(
      ([fields, opts]) => fields.createdAt === 1 && opts?.expireAfterSeconds,
    );
    assert.ok(ttlIndex);
    assert.equal(ttlIndex[1].expireAfterSeconds, 365 * 24 * 60 * 60);
  });

  it("returns field metadata and length limits derived from server Zod schemas", async () => {
    const newsRes = await reqJson(baseUrl, "/api/cms/news", {
      cookie: adminCookie,
    });
    assert.equal(newsRes.status, 200);
    assert.equal(newsRes.data.kind, "many");
    assert.equal(newsRes.data.permPrefix, "news.articles");
    const titleField = newsRes.data.fields.find((f) => f.name === "title");
    assert.deepEqual(titleField, {
      name: "title",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 140,
    });

    const eventsRes = await reqJson(baseUrl, "/api/cms/events", {
      cookie: adminCookie,
    });
    assert.equal(eventsRes.status, 200);
    const typeField = eventsRes.data.fields.find((f) => f.name === "type");
    assert.equal(typeField.type, "select");
    assert.deepEqual(typeField.options, ["Event", "Camp", "Other Activity"]);
    const endField = eventsRes.data.fields.find((f) => f.name === "endDate");
    assert.equal(endField.type, "date");
    assert.equal(endField.required, false);
  });
});
