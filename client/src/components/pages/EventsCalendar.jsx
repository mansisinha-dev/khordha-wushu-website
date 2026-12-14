import { useState } from "react";
import {
  eventMatchesMonth,
  formatIsoDate,
  getMonthMeta,
  parseIsoDate,
  toIsoDate,
} from "../../utils/dates";
import { EventStatusPill } from "../common/EventCardsGrid";
import EmptyState from "../common/EmptyState";

const DOW_LABELS = [
  { id: "sun", label: "S" },
  { id: "mon", label: "M" },
  { id: "tue", label: "T" },
  { id: "wed", label: "W" },
  { id: "thu", label: "T" },
  { id: "fri", label: "F" },
  { id: "sat", label: "S" },
];
const INITIAL_TODAY = parseIsoDate(toIsoDate()) || {
  year: 2026,
  month: 12,
  day: 13,
};

function toDayIso(year, monthIndex, day) {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export default function EventsCalendar({
  events = [],
  eyebrow,
  onSelectEvent,
}) {
  const [cursor, setCursor] = useState({
    year: INITIAL_TODAY.year,
    monthIndex: INITIAL_TODAY.month - 1,
  });
  const [selectedDay, setSelectedDay] = useState(null);

  const current = getMonthMeta(cursor.year, cursor.monthIndex);
  const shiftMonth = (delta) => {
    setSelectedDay(null);
    setCursor((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.monthIndex + delta, 1));
      return { year: next.getUTCFullYear(), monthIndex: next.getUTCMonth() };
    });
  };

  const monthEvents = events
    .filter((e) => eventMatchesMonth(e, current.year, current.monthIndex))
    .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

  const getEventsForDay = (day) => {
    const iso = toDayIso(current.year, current.monthIndex, day);
    return monthEvents.filter((e) => {
      const start = e.startDate || "";
      const end = e.endDate || start;
      return iso >= start && iso <= end;
    });
  };

  const selectedIso = selectedDay
    ? toDayIso(current.year, current.monthIndex, selectedDay)
    : null;
  const visibleAgenda = selectedDay
    ? getEventsForDay(selectedDay)
    : monthEvents;

  const leadingBlanks = Array.from({ length: current.offset }, (_, i) => i);
  const monthDays = Array.from({ length: current.days }, (_, i) => i + 1);
  const isCurrentMonth =
    INITIAL_TODAY.year === current.year &&
    INITIAL_TODAY.month - 1 === current.monthIndex;

  return (
    <div className="calendar-shell">
      <div className="cal-widget">
        <div className="cal-nav">
          <button
            type="button"
            className="icon-btn cal-nav-btn"
            aria-label="Previous Month"
            onClick={() => shiftMonth(-1)}
          >
            ‹
          </button>
          <span className="cal-nav__title">{current.label}</span>
          <button
            type="button"
            className="icon-btn cal-nav-btn"
            aria-label="Next Month"
            onClick={() => shiftMonth(1)}
          >
            ›
          </button>
        </div>

        <div className="cal-grid">
          {DOW_LABELS.map((d) => (
            <div key={d.id} className="cal-dow">
              {d.label}
            </div>
          ))}
          {leadingBlanks.map((b) => (
            <div
              key={`blank-${current.year}-${current.monthIndex}-${b}`}
              className="cal-day cal-day--muted"
            />
          ))}
          {monthDays.map((day) => {
            const iso = toDayIso(current.year, current.monthIndex, day);
            const activeEvents = getEventsForDay(day);
            const startsHere = activeEvents.find((e) => e.startDate === iso);
            const inRange = activeEvents.length > 0 && !startsHere;
            const isToday = isCurrentMonth && INITIAL_TODAY.day === day;
            const isSelected = selectedDay === day;
            const classes = [
              "cal-day",
              startsHere ? "cal-day--event" : "",
              inRange ? "cal-day--range" : "",
              isToday ? "cal-day--today" : "",
              isSelected ? "cal-day--selected" : "",
            ]
              .filter(Boolean)
              .join(" ");

            const label = activeEvents.length
              ? `${formatIsoDate(iso)} — ${activeEvents.map((e) => e.title).join(", ")}`
              : `${formatIsoDate(iso)}${isToday ? " (Today)" : ""}`;

            return (
              <button
                key={day}
                type="button"
                className={classes}
                title={label}
                aria-label={label}
                aria-pressed={isSelected}
                onClick={() =>
                  setSelectedDay((prev) => (prev === day ? null : day))
                }
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="cal-legend">
          <span>
            <span className="cal-dot cal-dot--event" />
            Event Day
          </span>
          <span>
            <span className="cal-dot cal-dot--range" />
            Active Days
          </span>
          <span>
            <span className="cal-dot cal-dot--today" />
            Today
          </span>
        </div>
      </div>

      <div className="cal-agenda">
        <div className="cal-agenda__head">
          <div>
            {eyebrow && <span className="eyebrow mb-xs">{eyebrow}</span>}
            <h3>
              {selectedIso
                ? `Schedule for ${formatIsoDate(selectedIso)}`
                : `Schedule for ${current.label}`}
            </h3>
          </div>
          {selectedDay !== null && (
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => setSelectedDay(null)}
            >
              Show All {current.short}
            </button>
          )}
        </div>

        {visibleAgenda.length ? (
          visibleAgenda.map((ev) => (
            <a
              key={ev.id}
              href={`#/events/${ev.id}`}
              className="cal-agenda-card"
              onClick={(e) => {
                e.preventDefault();
                onSelectEvent(ev.id);
              }}
            >
              <div className="cal-date-badge">
                <span className="cal-date-badge__day">
                  {ev.calendarDay ?? "—"}
                </span>
                <span className="cal-date-badge__mon">{current.short}</span>
              </div>
              <div>
                <div className="flex-row--sm mb-xs">
                  <span className="pill pill--crimson">{ev.type}</span>
                  <EventStatusPill status={ev.status} />
                </div>
                <h3 className="text-md">{ev.title}</h3>
                <div className="text-xs text-muted mt-xs">
                  {ev.displayDate} · 📍 {ev.venue}
                </div>
              </div>
              <span className="btn btn--sm btn--outline">Sub Events →</span>
            </a>
          ))
        ) : (
          <EmptyState
            icon="📅"
            title={
              selectedIso
                ? `No Events on ${formatIsoDate(selectedIso)}`
                : "No Scheduled Events"
            }
            message={
              selectedIso
                ? "Click the same date again or use Show All to view the full month schedule."
                : "Use the arrows to switch months."
            }
          />
        )}
      </div>
    </div>
  );
}
