import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { CMS_UI_MODULES } from "../src/config/cmsModules.js";
import {
  GOVERNANCE_CARDS,
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PAGE_SECTIONS,
} from "../src/config/siteShell.js";

function assertUniqueIds(label, items) {
  const seen = new Set();
  for (const item of items) {
    assert.equal(typeof item.id, "string", `${label} item missing string id`);
    assert.ok(item.id.trim().length > 0, `${label} item has empty id`);
    assert.ok(!seen.has(item.id), `${label} duplicate id: ${item.id}`);
    seen.add(item.id);
  }
}

describe("Client shell & UI metadata integrity", () => {
  it("ensures navigation and page section configs have unique non-empty ids", () => {
    assertUniqueIds("NAV_PRIMARY", NAV_PRIMARY);
    assertUniqueIds("NAV_MORE", NAV_MORE);
    assertUniqueIds("GOVERNANCE_CARDS", GOVERNANCE_CARDS);
    assertUniqueIds("LANDING_SECTIONS", LANDING_SECTIONS);
    for (const [route, sections] of Object.entries(PAGE_SECTIONS)) {
      assertUniqueIds(`PAGE_SECTIONS:${route}`, sections);
    }
  });

  it("ensures every CMS UI module defines labels and avoids duplicated schema limits", () => {
    for (const [key, cfg] of Object.entries(CMS_UI_MODULES)) {
      assert.ok(cfg.label, `${key} missing label`);
      assert.ok(cfg.permPrefix, `${key} missing permPrefix`);
      assert.ok(["one", "many"].includes(cfg.kind), `${key} invalid kind`);
      for (const [fieldName, meta] of Object.entries(cfg.fieldMeta || {})) {
        assert.ok(meta.label, `${key}.${fieldName} missing UI label`);
        assert.equal(
          meta.maxLength,
          undefined,
          `${key}.${fieldName} must not duplicate maxLength on client`,
        );
        assert.equal(
          meta.required,
          undefined,
          `${key}.${fieldName} must not duplicate required on client`,
        );
      }
    }
  });
});
