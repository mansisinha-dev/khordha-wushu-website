import { DOJOS } from "../data/landingShowcase.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getDojos() {
  return cachedService("dojos", () => prepareList(DOJOS));
}
