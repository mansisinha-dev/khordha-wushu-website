import { FAQS } from "../data/aboutGovernance";
import { prepareList } from "./serviceUtils";

export async function getFaqs() {
  return prepareList(FAQS);
}
