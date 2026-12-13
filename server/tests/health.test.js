import { describe, it } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import healthRouter from "../src/routes/health.js";

describe("GET /api/health", () => {
  it("returns ok status and current db connection state", async (t) => {
    const app = express();
    app.use("/api/health", healthRouter);

    const server = await new Promise((resolve) => {
      const s = app.listen(0, "127.0.0.1", () => resolve(s));
    });
    t.after(() => server.close());

    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body, { status: "ok", db: "disconnected" });
  });
});
