import { MEMBERS_HIERARCHY } from "../data/aboutGovernance";
import { prepareList } from "./serviceUtils";

export async function getMembersHierarchy() {
  return {
    tier1: prepareList(MEMBERS_HIERARCHY.tier1),
    tier2: prepareList(MEMBERS_HIERARCHY.tier2),
    tier3: prepareList(MEMBERS_HIERARCHY.tier3),
  };
}

export async function getAllMembers() {
  const tree = await getMembersHierarchy();
  return [...tree.tier1, ...tree.tier2, ...tree.tier3];
}
