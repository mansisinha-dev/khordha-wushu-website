process.env.AUTH_SECRET ||= "test-suite-32-char-secret-key-01";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { updateUserAccount } from "../src/services/userService.js";
import { CMS_MODULES } from "../src/validation/cmsSchemas.js";
import { saveModuleContent } from "../src/services/cmsService.js";

describe("Domain service layer unit rules", () => {
  it("updateUserAccount enforces self-email rule directly without HTTP", async () => {
    const store = {
      async findUserById(id) {
        return {
          id,
          name: "District Admin",
          email: "admin@khurda.test",
          roles: [{ id: "r1", permissions: ["admin.users.edit"] }],
        };
      },
    };
    const actor = {
      id: "u1",
      email: "admin@khurda.test",
      isPlatformAdmin: false,
      permissions: ["admin.users.edit"],
    };

    await assert.rejects(
      () =>
        updateUserAccount(store, null, actor, "u1", {
          email: "other@khurda.test",
        }),
      (err) => err.status === 400 && err.expose === true,
    );
  });

  it("saveModuleContent validates singleton updates directly via CMS schema", async () => {
    const saved = [];
    const store = {
      async listByModule() {
        return [{ tagline: "Existing", heroSummary: "Existing summary text" }];
      },
      async upsertSingleton(mod, data) {
        const rec = { id: "s1", moduleKey: mod, ...data };
        saved.push(rec);
        return rec;
      },
    };

    const res = await saveModuleContent(
      store,
      null,
      { email: "a@b.c", name: "Admin" },
      "hero",
      CMS_MODULES.hero,
      { tagline: "Updated District Wushu Tagline" },
    );
    assert.equal(res.status, 200);
    assert.equal(saved[0].tagline, "Updated District Wushu Tagline");
  });
});
