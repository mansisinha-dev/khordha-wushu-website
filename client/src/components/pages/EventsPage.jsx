import { useState } from "react";
import { getEvents } from "../../services/eventsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import EventCardsGrid from "../common/EventCardsGrid";
import PageHero from "../common/PageHero";
import EventsCalendar from "./EventsCalendar";

const STATUS_TABS = ["all", "upcoming", "current", "past"];

export default function EventsPage({ subEventId, onOpenCircular, onNavigate }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const { data: events, loading, error, retry } = useAsyncData(getEvents, []);

  if (subEventId) {
    if (loading || error) {
      return (
        <section className="section">
          <div className="container">
            <AsyncState loading={loading} error={error} onRetry={retry} />
          </div>
        </section>
      );
    }
    const ev = events.find((e) => e.id === subEventId);
    if (ev) {
      return (
        <>
          <PageHero
            crumb="Events / Sub Events"
            title={ev.title}
            subtitle={`${ev.type} · ${ev.date} · ${ev.venue}`}
            bgImage={ev.image}
            onNavigate={onNavigate}
          />
          <section className="section">
            <div className="container">
              <div
                className="toolbar"
                style={{ justifyContent: "space-between" }}
              >
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => onNavigate("/events")}
                >
                  ← Back to All Events
                </button>
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => onOpenCircular(ev.id)}
                >
                  📄 View Official Circular
                </button>
              </div>

              <div className="section-head">
                <span className="eyebrow">Events → Sub Events</span>
                <h2>Sub Events &amp; Session Schedule</h2>
                <p>{ev.summary}</p>
              </div>

              <div className={getGridClass(ev.subEvents.length)}>
                {ev.subEvents.map((sub, idx) => (
                  <div key={sub.id || sub.name} className="panel">
                    <div
                      className="card__meta"
                      style={{ marginBottom: "0.45rem" }}
                    >
                      <span className="pill pill--crimson">
                        Sub Event {idx + 1}
                      </span>
                      <span className="pill pill--gold">{sub.mat}</span>
                    </div>
                    <h3 style={{ marginBottom: "0.4rem" }}>{sub.name}</h3>
                    <p
                      style={{
                        fontSize: "0.88rem",
                        color: "var(--text-muted)",
                        marginBottom: "0.35rem",
                      }}
                    >
                      <strong>Division:</strong> {sub.division}
                    </p>
                    <p
                      style={{
                        fontSize: "0.88rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      <strong>Schedule:</strong> {sub.schedule}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>
      );
    }
  }

  const filtered = events.filter((e) => {
    if (statusFilter !== "all" && e.status !== statusFilter) return false;
    if (typeFilter !== "all" && e.type !== typeFilter) return false;
    return true;
  });

  return (
    <>
      <PageHero
        crumb="Events"
        title="Events, Camps & Other Activities"
        subtitle="Track Past, Current, and Upcoming Khurda Wushu championships, camps, and community displays."
        bgImage="/assets/taolu-action.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
          <div className="toolbar">
            {STATUS_TABS.map((st) => (
              <button
                key={st}
                type="button"
                className={`tab-btn${statusFilter === st ? " is-active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === "all"
                  ? "All Statuses"
                  : st[0].toUpperCase() + st.slice(1)}
              </button>
            ))}

            <select
              className="select"
              aria-label="Filter by Activity Type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types (Event / Camp / Other)</option>
              <option value="Event">Events</option>
              <option value="Camp">Camps</option>
              <option value="Other Activity">Other Activities</option>
            </select>
          </div>

          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : (
            <>
              <EventCardsGrid
                items={filtered}
                onSelectEvent={(id) => onNavigate(`/events/${id}`)}
                onOpenCircular={onOpenCircular}
              />

              <div style={{ marginTop: "2.25rem" }}>
                <EventsCalendar
                  events={events}
                  onSelectEvent={(id) => onNavigate(`/events/${id}`)}
                />
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
