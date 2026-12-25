process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../src/models/User.js";
import { createMongooseAuthStore } from "../src/services/authStore.js";
import { createMongooseCmsStore } from "../src/services/cmsStore.js";
import { hashPassword } from "../src/utils/password.js";

describe("Mongoose stores (authStore & cmsStore against real MongoDB)", () => {
  let mongod;
  let authStore;
  let cmsStore;

  before(async () => {
    const downloadDir = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../node_modules/.cache/mongodb-memory-server",
    );
    mongod = await MongoMemoryServer.create({
      binary: { downloadDir },
    });
    await mongoose.connect(mongod.getUri());
    authStore = createMongooseAuthStore();
    cmsStore = createMongooseCmsStore();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it("creates, finds, updates, bumps sessionVersion, and deletes roles & users", async () => {
    const role = await authStore.createRole({
      name: "Store Tester Role",
      description: "Created by store test",
      permissions: ["news.articles.view", "news.articles.create"],
    });
    assert.equal(role.name, "Store Tester Role");
    assert.equal((await authStore.findRoleById(role.id)).name, role.name);
    assert.equal((await authStore.findRoleByName(role.name)).id, role.id);

    const updatedRole = await authStore.updateRole(role.id, {
      permissions: ["news.articles.view"],
    });
    assert.deepEqual(updatedRole.permissions, ["news.articles.view"]);
    assert.ok((await authStore.listRoles()).some((r) => r.id === role.id));

    const user = await authStore.createUser({
      name: "Store User",
      email: "STORE-USER@Example.com",
      passwordHash: await hashPassword("StorePass123"),
      roleIds: [role.id],
      mustChangePassword: true,
    });
    assert.equal(user.email, "store-user@example.com");
    assert.equal(user.roles.length, 1);

    const rawBefore = await authStore.findUserByEmail("store-user@example.com");
    assert.equal(rawBefore.sessionVersion, 1);
    assert.ok((await authStore.listUsers()).some((u) => u.id === user.id));

    const updatedUser = await authStore.updateUser(user.id, {
      name: "Updated Store User",
      mustChangePassword: false,
      bumpSessionVersion: true,
    });
    assert.equal(updatedUser.name, "Updated Store User");
    assert.equal(updatedUser.mustChangePassword, false);

    const rawAfter = await authStore.findUserById(user.id);
    assert.equal(rawAfter.sessionVersion, 2);

    assert.equal(await authStore.deleteUser(user.id), true);
    assert.equal(await authStore.findUserById(user.id), null);
    assert.equal(await authStore.deleteRole(role.id), true);
    assert.equal(await authStore.findRoleById(role.id), null);
  });

  it("enforces atomic 5-try cap on consumeOtpAttempt across 20 parallel calls", async () => {
    const otpHash = createHash("sha256").update("556677").digest("hex");
    const user = await authStore.createUser({
      name: "OTP Stress User",
      email: "otp-stress@example.com",
      passwordHash: await hashPassword("OtpPass123"),
      roleIds: [],
    });

    await authStore.updateUser(user.id, {
      resetOtpHash: otpHash,
      resetOtpExpiresAt: new Date(Date.now() + 60_000),
      resetOtpAttempts: 0,
    });

    const parallelResults = await Promise.all(
      Array.from({ length: 20 }, () =>
        authStore.consumeOtpAttempt(user.id, "reset", 5),
      ),
    );
    const succeeded = parallelResults.filter(Boolean);
    assert.equal(succeeded.length, 5);

    const docAfter = await User.findById(user.id).lean();
    assert.equal(docAfter.resetOtpAttempts, 5);

    await authStore.updateUser(user.id, {
      pendingEmail: "next-stress@example.com",
      pendingEmailOtpHash: otpHash,
      pendingEmailOtpExpiresAt: new Date(Date.now() + 60_000),
      pendingEmailOtpAttempts: 0,
    });
    const emailBurst = await Promise.all(
      Array.from({ length: 20 }, () =>
        authStore.consumeOtpAttempt(user.id, "email", 5),
      ),
    );
    assert.equal(emailBurst.filter(Boolean).length, 5);
    await authStore.deleteUser(user.id);
  });

  it("creates, reads, updates, toggles visibility, upserts singletons, and deletes CMS records & messages", async () => {
    const created = await cmsStore.createRecord(
      "news",
      {
        title: "Real Mongo News",
        publishedOn: "2026-12-25",
        image: "/assets/taolu-action.webp",
        summary: "Stored in Mongo",
        body: "Full story in real MongoDB store",
      },
      1,
    );
    assert.equal(created.title, "Real Mongo News");
    assert.equal(
      (await cmsStore.findRecordById("news", created.id)).id,
      created.id,
    );
    assert.ok(
      (await cmsStore.listByModule("news")).some((n) => n.id === created.id),
    );
    assert.ok(
      (await cmsStore.listPublicAll()).some((n) => n.id === created.id),
    );

    const updated = await cmsStore.updateRecord(
      "news",
      created.id,
      {
        title: "Real Mongo News v2",
        publishedOn: "2026-12-25",
        image: "/assets/taolu-action.webp",
        summary: "Stored in Mongo",
        body: "Updated body",
      },
      2,
    );
    assert.equal(updated.title, "Real Mongo News v2");

    const hidden = await cmsStore.toggleRecordVisibility("news", created.id);
    assert.equal(hidden.visible, false);
    assert.equal(
      (await cmsStore.listPublicAll()).some((n) => n.id === created.id),
      false,
    );

    await cmsStore.upsertSingleton("hero", {
      hqBadge: "Affiliated to WAO",
      tagline: "First Tagline",
      heroSummary: "Summary one",
      heroImage: "/assets/hero-wushu.webp",
    });
    await cmsStore.upsertSingleton("hero", {
      hqBadge: "Affiliated to WAO",
      tagline: "Second Tagline",
      heroSummary: "Summary two",
      heroImage: "/assets/hero-wushu.webp",
    });
    const heroes = await cmsStore.listByModule("hero");
    assert.equal(heroes.length, 1);
    assert.equal(heroes[0].tagline, "Second Tagline");

    assert.equal(await cmsStore.deleteRecord("news", created.id), true);
    assert.equal(await cmsStore.findRecordById("news", created.id), null);

    const msg = await cmsStore.createMessage({
      type: "contact",
      topic: "General Inquiry",
      name: "Parent Test",
      email: "parent@example.com",
      phone: "9876543210",
      message: "Hello from real Mongo store test",
    });
    assert.ok(
      (await cmsStore.listMessages(["contact"])).some((m) => m.id === msg.id),
    );
    assert.equal((await cmsStore.findMessageById(msg.id)).id, msg.id);
    assert.equal(await cmsStore.deleteMessage(msg.id), true);
  });
});
