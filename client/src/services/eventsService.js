import { EVENTS_LIST } from "../data/landingNewsEvents";
import { prepareList } from "./serviceUtils";

export async function getEvents() {
  return prepareList(EVENTS_LIST);
}
