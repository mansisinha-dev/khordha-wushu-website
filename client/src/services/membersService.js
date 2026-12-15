import { MEMBERS_HIERARCHY } from "../data/aboutGovernance.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getMembersHierarchy() {
  return cachedService("membersHierarchy", async () => {
    const live = await getPublicCmsSlice("members");
    if (!Array.isArray(live)) {
      return {
        tier1: prepareList(MEMBERS_HIERARCHY.tier1),
        tier2: prepareList(MEMBERS_HIERARCHY.tier2),
        tier3: prepareList(MEMBERS_HIERARCHY.tier3),
      };
    }
    const items = prepareList(live);
    return {
      tier1: items.filter((m) => m.tier === "tier1"),
      tier2: items.filter((m) => m.tier === "tier2"),
      tier3: items.filter((m) => m.tier === "tier3"),
    };
  });
}

export async function getAllMembers() {
  const tree = await getMembersHierarchy();
  return [...tree.tier1, ...tree.tier2, ...tree.tier3];
}
