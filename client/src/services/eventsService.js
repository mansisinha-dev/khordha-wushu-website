import { EVENTS_LIST } from "../data/landingNewsEvents";
import { formatDateRange, getEventStatus, parseIsoDate } from "../utils/dates";
import { prepareList } from "./serviceUtils";

export async function getEvents() {
  return prepareList(EVENTS_LIST).map((ev) => ({
    ...ev,
    status: getEventStatus(ev.startDate, ev.endDate),
    displayDate: formatDateRange(ev.startDate, ev.endDate),
    calendarDay: parseIsoDate(ev.startDate)?.day ?? null,
  }));
}
