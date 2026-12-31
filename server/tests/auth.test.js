process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { after, before, describe, it } from "node:test";
import { hashPassword, verifyPassword } from "../src/utils/password.js";
import { createSessionToken, verifySessionToken } from "../src/utils/token.js";
import { jsonReq, startRbacTestHarness } from "./helpers/memoryStores.js";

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

describe("Auth sessions, OTP recovery, and upload signatures", () => {
  let ctx;

  before(async () => {
    ctx = await startRbacTestHarness();
  });

  after(async () => {
    await ctx.close();
  });

  it("logs forgot-password requests safely without user enumeration", async () => {
    const { baseUrl, store, adminId } = ctx;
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
      cookie: ctx.adminCookie,
    });
    assert.equal(oldAdminAfterReset.status, 401);

    const loginNew = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "secretary@example.com", password: "NewAdminPass1" },
    });
    assert.equal(loginNew.status, 200);
    ctx.adminCookie = loginNew.cookiePair;

    const restoreOrig = await jsonReq(baseUrl, "/api/auth/login", {
      method: "POST",
      body: { email: "secretary@example.com", password: "AdminPass123" },
    });
    assert.equal(restoreOrig.status, 401);
  });

  it("invalidates old session cookies on sign-out, password change, and admin edits", async () => {
    const { baseUrl, store, mediaRoleId, platformCookie } = ctx;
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
    const { baseUrl, store, adminRoleId } = ctx;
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
    const { baseUrl, store, mediaRoleId, platformCookie } = ctx;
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
    const deniedImg = await jsonReq(baseUrl, "/api/media/signature", {
      method: "POST",
      cookie: faqLogin.cookiePair,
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
    const { baseUrl, store, adminId } = ctx;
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
    const { baseUrl, adminCookie } = ctx;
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

  it("holds 5-try OTP lock atomically when 20 wrong guesses arrive at once", async () => {
    const { baseUrl, store, adminId, adminCookie } = ctx;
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
      assert.ok(concurrent.filter((r) => r.status === 429).length >= 16);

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
