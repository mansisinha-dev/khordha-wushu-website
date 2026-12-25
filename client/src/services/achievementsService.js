import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getAchievements() {
  return cachedService("achievements", async () => {
    const live = await getPublicCmsSlice("achievements");
    return prepareList(Array.isArray(live) ? live : []);
  });
}
