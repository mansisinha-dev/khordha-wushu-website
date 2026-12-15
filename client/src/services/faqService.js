import { FAQS } from "../data/aboutGovernance.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getFaqs() {
  return cachedService("faqs", async () => {
    const live = await getPublicCmsSlice("faqs");
    return prepareList(Array.isArray(live) ? live : FAQS);
  });
}
