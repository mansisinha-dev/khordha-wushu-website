import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import app, { createApp } from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandlers.js";
import { createEnquiryLimiter } from "../src/middleware/rateLimit.js";
import { validateBody } from "../src/middleware/validate.js";
import { warnIfSmtpMissing } from "../src/utils/mailer.js";
import { createSessionToken } from "../src/utils/token.js";
import {
  enquirySchema,
  faqQuestionSchema,
} from "../src/validation/enquirySchema.js";

async function startTempServer(targetApp, t) {
  const server = await new Promise((resolve) => {
    const s = targetApp.listen(0, "127.0.0.1", () => resolve(s));
  });
  t.after(() => server.close());
  const { port } = server.address();
  return `http://127.0.0.1:${port}`;
}

describe("Server security, error handlers, and validation", () => {
  it("sets helmet security headers and returns JSON 404 for unknown routes", async (t) => {
    const baseUrl = await startTempServer(app, t);
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.deepEqual(body, { error: "Not found" });
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.ok(res.headers.get("content-security-policy"));
    assert.equal(res.headers.get("x-powered-by"), null);
  });

  it("hides internal error details in central error handler", async (t) => {
    const testApp = express();
    testApp.get("/boom", () => {
      throw new Error("Sensitive database connection detail");
    });
    testApp.use(errorHandler);

    const origConsoleError = console.error;
    let logged = false;
    console.error = () => {
      logged = true;
    };
    t.after(() => {
      console.error = origConsoleError;
    });

    const baseUrl = await startTempServer(testApp, t);
    const res = await fetch(`${baseUrl}/boom`);
    const body = await res.json();

    assert.equal(res.status, 500);
    assert.deepEqual(body, { error: "Something went wrong" });
    assert.equal(logged, true);
  });

  it("validates enquiry and FAQ payloads against schema limits", () => {
    const okPlain = enquirySchema.safeParse({
      topic: "General Inquiry",
      name: "Asha Nayak",
      email: "asha@example.com",
      phone: "9437000000",
      message: "Looking for beginner batch timings.",
    });
    assert.equal(okPlain.success, true);

    const okCountryCode = enquirySchema.safeParse({
      topic: "General Inquiry",
      name: "Asha Nayak",
      email: "asha@example.com",
      phone: "+91 94370 00000",
      message: "Looking for beginner batch timings.",
    });
    assert.equal(okCountryCode.success, true);

    const badEmail = enquirySchema.safeParse({
      topic: "General Inquiry",
      name: "Asha Nayak",
      email: "not-an-email",
      phone: "9437000000",
      message: "Hello",
    });
    assert.equal(badEmail.success, false);

    const tooManyDigits = enquirySchema.safeParse({
      topic: "General Inquiry",
      name: "Asha Nayak",
      email: "asha@example.com",
      phone: "87657809-09079868798",
      message: "Hello",
    });
    assert.equal(tooManyDigits.success, false);

    const tooLongName = enquirySchema.safeParse({
      topic: "General Inquiry",
      name: "A".repeat(81),
      email: "asha@example.com",
      phone: "9437000000",
      message: "Hello",
    });
    assert.equal(tooLongName.success, false);

    const faqOk = faqQuestionSchema.safeParse({ question: "Batch timings?" });
    assert.equal(faqOk.success, true);
  });

  it("rejects invalid body with 400 and enforces rate limiting", async (t) => {
    const testApp = express();
    testApp.use(express.json());
    testApp.post(
      "/enquiry",
      createEnquiryLimiter(1),
      validateBody(enquirySchema),
      (req, res) => res.status(201).json({ ok: true, data: req.validatedBody }),
    );

    const baseUrl = await startTempServer(testApp, t);
    const badRes = await fetch(`${baseUrl}/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "", name: "A" }),
    });
    assert.equal(badRes.status, 400);
    assert.deepEqual(await badRes.json(), { error: "Invalid request data" });

    const limitedRes = await fetch(`${baseUrl}/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "General", name: "Test" }),
    });
    assert.equal(limitedRes.status, 429);
  });

  it("blocks unauthenticated requests to /api/media/signature", async (t) => {
    const baseUrl = await startTempServer(app, t);
    const res = await fetch(`${baseUrl}/api/media/signature`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceType: "image" }),
    });
    assert.equal(res.status, 401);
  });

  it("sets trust proxy only when TRUST_PROXY=1 and isolates login vs reset counters", async (t) => {
    const prevTrust = process.env.TRUST_PROXY;
    t.after(() => {
      process.env.TRUST_PROXY = prevTrust || "";
    });
    process.env.TRUST_PROXY = "";
    const noProxyApp = createApp({
      store: {
        async findUserByEmail() {
          return null;
        },
        serializeUser: (u) => u,
      },
    });
    assert.equal(Boolean(noProxyApp.get("trust proxy")), false);

    const baseUrl = await startTempServer(noProxyApp, t);
    for (let i = 0; i < 5; i++) {
      const r = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Forwarded-For": `10.0.0.${i + 1}`,
        },
        body: JSON.stringify({
          email: "nobody@example.com",
          password: "WrongPass1",
        }),
      });
      assert.equal(r.status, 401);
    }
    const blockedLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Forwarded-For": "10.0.0.99",
      },
      body: JSON.stringify({
        email: "nobody@example.com",
        password: "WrongPass1",
      }),
    });
    assert.equal(blockedLogin.status, 429);

    const separateOtpCounter = await fetch(
      `${baseUrl}/api/auth/reset-password-otp`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "nobody@example.com",
          otp: "123456",
          newPassword: "StrongPass1",
        }),
      },
    );
    assert.equal(separateOtpCounter.status, 400);

    process.env.TRUST_PROXY = "1";
    const proxyApp = createApp();
    assert.equal(proxyApp.get("trust proxy"), 1);
  });

  it("rejects AUTH_SECRET under 32 chars in all environments and answers 503 when DB is down", async (t) => {
    const prevSecret = process.env.AUTH_SECRET;
    const prevEnv = process.env.NODE_ENV;
    t.after(() => {
      process.env.AUTH_SECRET = prevSecret || "";
      process.env.NODE_ENV = prevEnv || "";
    });
    process.env.NODE_ENV = "development";
    process.env.AUTH_SECRET = "only-16-chars-key";
    assert.throws(() => createSessionToken("u-1"), /at least 32 characters/);

    const baseUrl = await startTempServer(app, t);
    const dbDownRes = await fetch(`${baseUrl}/api/cms/public`);
    assert.equal(dbDownRes.status, 503);
    assert.deepEqual(await dbDownRes.json(), { error: "Database unavailable" });
  });

  it("logs a clear startup warning when SMTP credentials are not configured", (t) => {
    const prevUser = process.env.SMTP_USER;
    const prevPass = process.env.SMTP_PASS;
    const prevWarn = console.warn;
    const warned = [];
    console.warn = (msg) => warned.push(String(msg));
    t.after(() => {
      console.warn = prevWarn;
      process.env.SMTP_USER = prevUser || "";
      process.env.SMTP_PASS = prevPass || "";
    });

    process.env.SMTP_USER = "";
    process.env.SMTP_PASS = "";
    assert.equal(warnIfSmtpMissing(), true);
    assert.match(warned[0], /SMTP_USER.*cannot be delivered/i);

    process.env.SMTP_USER = "ops@example.com";
    process.env.SMTP_PASS = "app-pass";
    assert.equal(warnIfSmtpMissing(), false);
  });
});
