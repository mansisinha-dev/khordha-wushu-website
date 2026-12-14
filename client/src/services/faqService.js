import { FAQS } from "../data/aboutGovernance.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getFaqs() {
  return cachedService("faqs", () => prepareList(FAQS));
}
