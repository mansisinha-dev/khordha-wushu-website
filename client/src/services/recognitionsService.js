import { RECOGNITIONS } from "../data/aboutGovernance.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getRecognitions() {
  return cachedService("recognitions", () => prepareList(RECOGNITIONS));
}
