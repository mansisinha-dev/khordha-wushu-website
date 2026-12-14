import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  GOVERNANCE_CARDS,
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PARTNERS,
  STATS,
} from "../src/data/siteConfig.js";
import {
  ANNOUNCEMENTS,
  EVENTS_LIST,
  NEWS_ITEMS,
} from "../src/data/landingNewsEvents.js";
import {
  ACHIEVEMENTS,
  DOJOS,
  GALLERY_ALBUMS,
  HIGHLIGHT_VIDEOS,
} from "../src/data/landingShowcase.js";
import {
  ABOUT_STORY,
  CORE_VALUES,
  FAQS,
  MEMBERS_HIERARCHY,
  RECOGNITIONS,
  TESTIMONIALS,
} from "../src/data/aboutGovernance.js";

function assertUniqueIds(label, items) {
  const seen = new Set();
  for (const item of items) {
    assert.equal(typeof item.id, "string", `${label} item missing string id`);
    assert.ok(item.id.trim().length > 0, `${label} item has empty id`);
    assert.ok(!seen.has(item.id), `${label} duplicate id: ${item.id}`);
    seen.add(item.id);
  }
}

describe("Data record integrity", () => {
  it("ensures every collection has unique non-empty ids", () => {
    assertUniqueIds("NAV_PRIMARY", NAV_PRIMARY);
    assertUniqueIds("NAV_MORE", NAV_MORE);
    assertUniqueIds("PARTNERS", PARTNERS);
    assertUniqueIds("STATS", STATS);
    assertUniqueIds("GOVERNANCE_CARDS", GOVERNANCE_CARDS);
    assertUniqueIds("LANDING_SECTIONS", LANDING_SECTIONS);
    assertUniqueIds("ANNOUNCEMENTS", ANNOUNCEMENTS);
    assertUniqueIds("NEWS_ITEMS", NEWS_ITEMS);
    assertUniqueIds("EVENTS_LIST", EVENTS_LIST);
    assertUniqueIds(
      "EVENT_SUBEVENTS",
      EVENTS_LIST.flatMap((ev) => ev.subEvents),
    );
    assertUniqueIds("GALLERY_ALBUMS", GALLERY_ALBUMS);
    assertUniqueIds(
      "GALLERY_PHOTOS",
      GALLERY_ALBUMS.flatMap((alb) => alb.photos),
    );
    assertUniqueIds("HIGHLIGHT_VIDEOS", HIGHLIGHT_VIDEOS);
    assertUniqueIds(
      "VIDEO_HIGHLIGHTS",
      HIGHLIGHT_VIDEOS.flatMap((v) => v.highlights),
    );
    assertUniqueIds("ABOUT_STORY_PARAGRAPHS", ABOUT_STORY.paragraphs);
    assertUniqueIds("ACHIEVEMENTS", ACHIEVEMENTS);
    assertUniqueIds("DOJOS", DOJOS);
    assertUniqueIds("CORE_VALUES", CORE_VALUES);
    assertUniqueIds("TESTIMONIALS", TESTIMONIALS);
    assertUniqueIds("MEMBERS", [
      ...MEMBERS_HIERARCHY.tier1,
      ...MEMBERS_HIERARCHY.tier2,
      ...MEMBERS_HIERARCHY.tier3,
    ]);
    assertUniqueIds("RECOGNITIONS", RECOGNITIONS);
    assertUniqueIds("FAQS", FAQS);
  });
});
