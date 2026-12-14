import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  eventMatchesMonth,
  formatDateRange,
  formatIsoDate,
  getEventStatus,
  getMonthMeta,
  parseIsoDate,
} from "../src/utils/dates.js";

describe("ISO date helpers", () => {
  it("parses valid YYYY-MM-DD dates and rejects invalid ones", () => {
    assert.deepEqual(parseIsoDate("2026-12-26"), {
      year: 2026,
      month: 12,
      day: 26,
    });
    assert.equal(parseIsoDate("2026-02-30"), null);
    assert.equal(parseIsoDate("Dec 26, 2026"), null);
  });

  it("formats single dates and same-month / cross-month ranges", () => {
    assert.equal(formatIsoDate("2026-12-10"), "Dec 10, 2026");
    assert.equal(formatDateRange("2027-01-10", "2027-01-10"), "Jan 10, 2027");
    assert.equal(
      formatDateRange("2026-12-26", "2026-12-28"),
      "Dec 26–28, 2026",
    );
    assert.equal(
      formatDateRange("2026-11-28", "2026-12-02"),
      "Nov 28 – Dec 2, 2026",
    );
  });

  it("computes upcoming, ongoing, and completed event statuses", () => {
    assert.equal(
      getEventStatus("2026-12-26", "2026-12-28", "2026-12-13"),
      "upcoming",
    );
    assert.equal(
      getEventStatus("2026-12-05", "2026-12-20", "2026-12-13"),
      "ongoing",
    );
    assert.equal(
      getEventStatus("2026-12-05", "2026-12-20", "2026-12-20"),
      "ongoing",
    );
    assert.equal(
      getEventStatus("2026-11-10", "2026-11-15", "2026-12-13"),
      "completed",
    );
  });

  it("computes calendar month metadata and month event matching", () => {
    const dec = getMonthMeta(2026, 11);
    assert.equal(dec.label, "December 2026");
    assert.equal(dec.short, "DEC");
    assert.equal(dec.days, 31);
    assert.equal(dec.offset, 2);

    assert.strictEqual(
      eventMatchesMonth(
        { startDate: "2026-12-26", endDate: "2026-12-28" },
        2026,
        11,
      ),
      true,
    );
    assert.strictEqual(
      eventMatchesMonth(
        { startDate: "2027-01-10", endDate: "2027-01-10" },
        2026,
        11,
      ),
      false,
    );
  });
});
