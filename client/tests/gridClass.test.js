import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getGridClass } from "../src/utils/gridClass.js";

describe("getGridClass", () => {
  it("uses single column for 1 item", () => {
    assert.equal(getGridClass(1), "grid grid--1");
  });

  it("uses 2-column balanced layout for 2 or 4 items", () => {
    assert.equal(getGridClass(2), "grid grid--2");
    assert.equal(getGridClass(4), "grid grid--2");
  });

  it("uses 3-column grid otherwise", () => {
    assert.equal(getGridClass(0), "grid grid--3");
    assert.equal(getGridClass(3), "grid grid--3");
    assert.equal(getGridClass(6), "grid grid--3");
  });
});
