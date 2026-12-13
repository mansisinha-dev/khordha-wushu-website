import { ACHIEVEMENTS } from "../data/landingShowcase";
import { prepareList } from "./serviceUtils";

export async function getAchievements() {
  return prepareList(ACHIEVEMENTS);
}
