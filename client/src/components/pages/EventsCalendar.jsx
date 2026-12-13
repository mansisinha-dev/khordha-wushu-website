import { useState } from "react";
import { EVENTS_LIST } from "../../data/landingNewsEvents";
import { EventStatusPill } from "../common/EventCardsGrid";
import EmptyState from "../common/EmptyState";

const MONTHS = [
  { label: "November 2026", short: "NOV", days: 30, offset: 0, today: null },
  { label: "December 2026", short: "DEC", days: 31, offset: 2, today: 13 },
  { label: "January 2027", short: "JAN", days: 31, offset: 5, today: null },
];
const DOW_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export default function EventsCalendar({ onSelectEvent }) {
  const [monthIdx, setMonthIdx] = useState(1);
  const current = MONTHS[monthIdx];

  const monthEvents = EVENTS_LIST.filter(
    (e) => e.calendarDay && e.calendarMonth === current.label,
  ).sort((a, b) => a.calendarDay - b.calendarDay);

  const eventByDay = Object.fromEntries(
    monthEvents.map((e) => [e.calendarDay, e]),
  );

  const leadingBlanks = Array.from({ length: current.offset }, (_, i) => i);
  const monthDays = Array.from({ length: current.days }, (_, i) => i + 1);

  return (
    <div className="calendar-shell">
      <div className="cal-widget">
        <div className="cal-nav">
          <button
            type="button"
            className="icon-btn"
            style={{ width: "32px", height: "32px" }}
            disabled={monthIdx === 0}
            aria-label="Previous Month"
            onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
          >
            ‹
          </button>
          <span className="cal-nav__title">{current.label}</span>
          <button
            type="button"
            className="icon-btn"
            style={{ width: "32px", height: "32px" }}
            disabled={monthIdx === MONTHS.length - 1}
            aria-label="Next Month"
            onClick={() =>
              setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))
            }
          >
            ›
          </button>
        </div>

        <div className="cal-grid">
          {DOW_LABELS.map((d, idx) => (
            <div key={`${d}-${idx}`} className="cal-dow">
              {d}
            </div>
          ))}
          {leadingBlanks.map((b) => (
            <div key={`blank-${b}`} className="cal-day cal-day--muted" />
          ))}
          {monthDays.map((day) => {
            const ev = eventByDay[day];
            const isToday = current.today === day;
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

        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            justifyContent: "center",
            marginTop: "0.75rem",
            fontSize: "0.72rem",
            color: "var(--text-muted)",
          }}
        >
          <span>
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: "var(--accent)",
                marginRight: "4px",
              }}
            />
            Event Day
          </span>
          <span>
            <span
              style={{
                display: "inline-block",
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                border: "1.5px solid var(--gold-bright)",
                marginRight: "4px",
              }}
            />
            Today
          </span>
        </div>
      </div>

      <div className="cal-agenda">
        <div>
          <span className="eyebrow" style={{ marginBottom: "0.25rem" }}>
            Events Calendar
          </span>
          <h3>Schedule for {current.label}</h3>
        </div>

        {monthEvents.length ? (
          monthEvents.map((ev) => (
            <div
              key={ev.id}
              className="cal-agenda-card"
              onClick={() => onSelectEvent(ev.id)}
            >
              <div className="cal-date-badge">
                <span className="cal-date-badge__day">{ev.calendarDay}</span>
                <span className="cal-date-badge__mon">{current.short}</span>
              </div>
              <div>
                <div
                  style={{
                    display: "flex",
                    gap: "0.35rem",
                    flexWrap: "wrap",
                    marginBottom: "0.25rem",
                  }}
                >
                  <span className="pill pill--crimson">{ev.type}</span>
                  <EventStatusPill status={ev.status} />
                </div>
                <h3 style={{ fontSize: "1rem" }}>{ev.title}</h3>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-muted)",
                    marginTop: "0.2rem",
                  }}
                >
                  📍 {ev.venue}
                </div>
              </div>
              <span className="btn btn--sm btn--outline">Sub Events →</span>
            </div>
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
