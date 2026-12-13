import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { safeUrl } from "../src/utils/safeUrl.js";

describe("safeUrl", () => {
  it("allows https links", () => {
    assert.equal(
      safeUrl("https://wushuodisha.com/contact"),
      "https://wushuodisha.com/contact",
    );
  });

  it("allows http links prior to https-only hardening", () => {
    assert.equal(safeUrl("http://example.com/page"), "http://example.com/page");
  });

  it("allows relative and hash links", () => {
    assert.equal(safeUrl("/news"), "/news");
    assert.equal(safeUrl("#sec-events"), "#sec-events");
  });

  it("blocks javascript: and invalid URLs", () => {
    assert.equal(safeUrl("javascript:alert(1)"), "#");
    assert.equal(safeUrl("DATA:text/html,<script>alert(1)</script>"), "#");
  });

  it("returns fallback for empty or non-string inputs", () => {
    assert.equal(safeUrl(""), "#");
    assert.equal(safeUrl("   "), "#");
    assert.equal(safeUrl(null), "#");
    assert.equal(safeUrl(undefined), "#");
    assert.equal(safeUrl(123, "/safe"), "/safe");
  });
});
