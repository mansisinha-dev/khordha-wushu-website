import { useState } from "react";
import {
  eventMatchesMonth,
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

export default function EventsCalendar({
  events = [],
  eyebrow,
  onSelectEvent,
}) {
  const [cursor, setCursor] = useState({
    year: INITIAL_TODAY.year,
    monthIndex: INITIAL_TODAY.month - 1,
  });

  const current = getMonthMeta(cursor.year, cursor.monthIndex);
  const shiftMonth = (delta) => {
    setCursor((prev) => {
      const next = new Date(Date.UTC(prev.year, prev.monthIndex + delta, 1));
      return { year: next.getUTCFullYear(), monthIndex: next.getUTCMonth() };
    });
  };

  const monthEvents = events
    .filter((e) => eventMatchesMonth(e, current.year, current.monthIndex))
    .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

  const eventByDay = Object.fromEntries(
    monthEvents
      .map((e) => [parseIsoDate(e.startDate)?.day, e])
      .filter(([day]) => Number.isInteger(day)),
  );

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
            const ev = eventByDay[day];
            const isToday = isCurrentMonth && INITIAL_TODAY.day === day;
            if (ev) {
              return (
                <button
                  key={day}
                  type="button"
                  className="cal-day cal-day--event"
                  title={ev.title}
                  onClick={() => onSelectEvent(ev.id)}
                >
                  {day}
                </button>
              );
            }
            return (
              <div
                key={day}
                className={`cal-day${isToday ? " cal-day--today" : ""}`}
                title={isToday ? "Today" : undefined}
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="cal-legend">
          <span>
            <span className="cal-dot cal-dot--event" />
            Event Day
          </span>
          <span>
            <span className="cal-dot cal-dot--today" />
            Today
          </span>
        </div>
      </div>

      <div className="cal-agenda">
        <div>
          {eyebrow && <span className="eyebrow mb-xs">{eyebrow}</span>}
          <h3>Schedule for {current.label}</h3>
        </div>

        {monthEvents.length ? (
          monthEvents.map((ev) => (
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
            title="No Scheduled Events"
            message="Use the arrows to switch months."
          />
        )}
      </div>
    </div>
  );
}
