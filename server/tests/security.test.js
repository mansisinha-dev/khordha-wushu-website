import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import app from "../src/app.js";
import { errorHandler } from "../src/middleware/errorHandlers.js";
import { createEnquiryLimiter } from "../src/middleware/rateLimit.js";
import {
  enquirySchema,
  faqQuestionSchema,
  validateBody,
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
});
