import { EVENTS_LIST } from "../data/landingNewsEvents.js";
import {
  formatDateRange,
  getEventStatus,
  parseIsoDate,
} from "../utils/dates.js";
import { cachedService, prepareList } from "./serviceUtils.js";

export async function getEvents() {
  return cachedService("events", () =>
    prepareList(EVENTS_LIST).map((ev) => ({
      ...ev,
      status: getEventStatus(ev.startDate, ev.endDate),
      displayDate: formatDateRange(ev.startDate, ev.endDate),
      calendarDay: parseIsoDate(ev.startDate)?.day ?? null,
    })),
  );
}
