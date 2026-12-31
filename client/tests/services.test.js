import { beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  cachedService,
  clearServiceCache,
  prepareList,
} from "../src/services/serviceUtils.js";
import {
  getPageContent,
  getSiteSettings,
} from "../src/services/siteService.js";
import { getEvents } from "../src/services/eventsService.js";
import { getNewsItems } from "../src/services/newsService.js";
import { getDojos } from "../src/services/dojosService.js";
import {
  clearPublicCmsCache,
  loadPublicCmsData,
} from "../src/services/publicCmsCache.js";
import { submitEnquiry } from "../src/services/enquiryService.js";

const SAMPLE_API_CMS = {
  hero: { tagline: "Test Tagline", heroSummary: "Summary for Khurda Wushu." },
  appearance: {
    districtName: "Khurda District Wushu Association",
    shortName: "KHURDA WUSHU",
    newsLimit: "3",
  },
  dojos: [
    {
      id: "d-1",
      name: "Unit-6 Hall",
      area: "Bhubaneswar",
      visible: true,
      displayOrder: 1,
    },
  ],
  news: [
    {
      id: "n-1",
      title: "Older News",
      publishedOn: "2026-12-01",
      visible: true,
      displayOrder: 1,
    },
    {
      id: "n-2",
      title: "Newer News",
      publishedOn: "2026-12-10",
      visible: true,
      displayOrder: 2,
    },
  ],
  events: [
    {
      id: "e-1",
      title: "District Championship",
      startDate: "2026-12-26",
      endDate: "2026-12-28",
      visible: true,
      displayOrder: 1,
    },
  ],
};

function withMockCmsFetch(t, cmsPayload = SAMPLE_API_CMS) {
  const prevWindow = globalThis.window;
  const prevFetch = globalThis.fetch;
  globalThis.window = {};
  globalThis.fetch = async () => ({
    ok: true,
    async json() {
      return { data: cmsPayload };
    },
  });
  clearPublicCmsCache();
  t.after(() => {
    globalThis.window = prevWindow;
    globalThis.fetch = prevFetch;
    clearPublicCmsCache();
  });
}

describe("services layer", () => {
  beforeEach(() => {
    clearServiceCache();
    clearPublicCmsCache();
  });

  it("filters hidden items, sorts by displayOrder, and does not mutate source arrays", () => {
    const source = [
      { id: "b", displayOrder: 2, visible: true },
      { id: "hidden", displayOrder: 0, visible: false },
      { id: "a", displayOrder: 1, visible: true },
    ];
    const result = prepareList(source);
    assert.deepEqual(
      result.map((x) => x.id),
      ["a", "b"],
    );
    result[0].id = "mutated";
    assert.equal(source[2].id, "a");
  });

  it("caches repeated requests and resets cleanly on clearServiceCache", async () => {
    let calls = 0;
    const loader = () => {
      calls += 1;
      return { count: calls, nested: { value: "initial" } };
    };

    const [first, second] = await Promise.all([
      cachedService("test:key", loader),
      cachedService("test:key", loader),
    ]);
    assert.equal(calls, 1);
    assert.equal(first.count, 1);
    assert.equal(second.count, 1);

    first.nested.value = "changed";
    const third = await cachedService("test:key", loader);
    assert.equal(calls, 1);
    assert.equal(third.nested.value, "initial");

    clearServiceCache();
    const fourth = await cachedService("test:key", loader);
    assert.equal(calls, 2);
    assert.equal(fourth.count, 2);
  });

  it("drops failed cache entries so retries run again", async () => {
    let calls = 0;
    const flakyLoader = () => {
      calls += 1;
      if (calls === 1) throw new Error("Network error");
      return { ok: true };
    };

    await assert.rejects(
      () => cachedService("test:flaky", flakyLoader),
      /Network error/,
    );
    const recovered = await cachedService("test:flaky", flakyLoader);
    assert.deepEqual(recovered, { ok: true });
    assert.equal(calls, 2);
  });

  it("returns independent defensive copies from domain services backed by API", async (t) => {
    withMockCmsFetch(t);
    const settingsA = await getSiteSettings();
    const originalName = settingsA.districtName;
    settingsA.districtName = "Tampered Name";

    const settingsB = await getSiteSettings();
    assert.equal(settingsB.districtName, originalName);

    const dojosA = await getDojos();
    const firstDojoName = dojosA[0].name;
    dojosA[0].name = "Tampered Dojo";
    const dojosB = await getDojos();
    assert.equal(dojosB[0].name, firstDojoName);

    const aboutContent = await getPageContent("about");
    assert.ok(aboutContent?.hero?.title);
  });

  it("orders news newest-first and computes event status and displayDate", async (t) => {
    withMockCmsFetch(t);
    const news = await getNewsItems();
    assert.equal(news[0].id, "n-2");
    for (let i = 1; i < news.length; i += 1) {
      assert.ok(news[i - 1].publishedOn >= news[i].publishedOn);
      assert.ok(news[i].displayDate.length > 0);
    }

    const events = await getEvents();
    assert.equal(events.length, 1);
    for (const ev of events) {
      assert.ok(["upcoming", "ongoing", "completed"].includes(ev.status));
      assert.ok(ev.displayDate.length > 0);
    }
  });

  it("rejects and resets public CMS cache on fetch failure", async (t) => {
    const prevWindow = globalThis.window;
    const prevFetch = globalThis.fetch;
    t.after(() => {
      globalThis.window = prevWindow;
      globalThis.fetch = prevFetch;
      clearPublicCmsCache();
    });

    globalThis.window = {};
    let attempts = 0;
    globalThis.fetch = async () => {
      attempts += 1;
      if (attempts === 1) throw new Error("Network offline");
      return {
        ok: true,
        async json() {
          return { data: { news: [] } };
        },
      };
    };

    clearPublicCmsCache();
    await assert.rejects(() => loadPublicCmsData(), /Network offline/);
    const recovered = await loadPublicCmsData();
    assert.deepEqual(recovered, { news: [] });
    assert.equal(attempts, 2);
  });

  it("returns explicit failure message when contact submission cannot reach server", async (t) => {
    const prevWindow = globalThis.window;
    const prevFetch = globalThis.fetch;
    t.after(() => {
      globalThis.window = prevWindow;
      globalThis.fetch = prevFetch;
    });
    globalThis.window = {};
    globalThis.fetch = async () => {
      throw new Error("Connection refused");
    };
    const res = await submitEnquiry({
      topic: "General",
      name: "Parent",
      email: "parent@example.com",
      phone: "9876543210",
      message: "Test message",
    });
    assert.equal(res.delivered, false);
    assert.equal(res.error, true);
    assert.equal(res.message, "Not sent. Please try again.");
  });
});
