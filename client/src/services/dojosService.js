import { DOJOS } from "../data/landingShowcase";
import { prepareList } from "./serviceUtils";

export async function getDojos() {
  return prepareList(DOJOS);
}
