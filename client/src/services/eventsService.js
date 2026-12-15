import { EVENTS_LIST } from "../data/landingNewsEvents.js";
import {
  formatDateRange,
  getEventStatus,
  parseIsoDate,
} from "../utils/dates.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getEvents() {
  return cachedService("events", async () => {
    const live = await getPublicCmsSlice("events");
    const source = Array.isArray(live) ? live : EVENTS_LIST;
    return prepareList(source).map((ev) => ({
      ...ev,
      subEvents: Array.isArray(ev.subEvents) ? ev.subEvents : [],
      status: getEventStatus(ev.startDate, ev.endDate),
      displayDate: formatDateRange(ev.startDate, ev.endDate),
      calendarDay: parseIsoDate(ev.startDate)?.day ?? null,
    }));
  });
}
