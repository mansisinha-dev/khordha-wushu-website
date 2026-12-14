import { ACHIEVEMENTS } from "../data/landingShowcase.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getAchievements() {
  return cachedService("achievements", () => prepareList(ACHIEVEMENTS));
}
