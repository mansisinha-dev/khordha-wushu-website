import { DOJOS } from "../data/landingShowcase.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getDojos() {
  return cachedService("dojos", async () => {
    const live = await getPublicCmsSlice("dojos");
    return prepareList(Array.isArray(live) ? live : DOJOS);
  });
}
