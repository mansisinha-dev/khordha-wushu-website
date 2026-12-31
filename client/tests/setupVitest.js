import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { clearPublicCmsCache } from "../src/services/publicCmsCache.js";
import { clearServiceCache } from "../src/services/serviceUtils.js";

afterEach(() => {
  cleanup();
  clearServiceCache();
  clearPublicCmsCache();
});
