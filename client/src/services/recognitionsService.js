import { RECOGNITIONS } from "../data/aboutGovernance";
import { prepareList } from "./serviceUtils";

export async function getRecognitions() {
  return prepareList(RECOGNITIONS);
}
