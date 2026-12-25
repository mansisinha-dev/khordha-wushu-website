import { useState } from "react";
import { getEvents } from "../../services/eventsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import EventCardsGrid from "../common/EventCardsGrid";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";
import EventsCalendar from "./EventsCalendar";

const STATUS_TABS = ["all", "upcoming", "ongoing", "completed"];

export default function EventsPage({ subEventId, onOpenCircular, onNavigate }) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const { data: events, loading, error, retry } = useAsyncData(getEvents, []);
  const { data: listContent } = usePageContent("events");
  const { data: detailContent } = usePageContent("eventDetail");
  const hero = listContent?.hero;
  const sections = listContent?.sections || {};
  const detailHero = detailContent?.hero;
  const detailSub = detailContent?.sections?.subEvents;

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
            crumb={detailHero?.crumb}
            title={ev.title}
            subtitle={`${ev.type} · ${ev.displayDate} · ${ev.venue}`}
            bgImage={ev.image}
            onNavigate={onNavigate}
          />
          <SectionBackground>
            <div className="toolbar toolbar--between">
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
                <Icon name="fileText" size={14} />{" "}
                {ev.sample ? "View Sample Circular" : "View Circular"}
              </button>
            </div>

            <SectionHead
              content={
                detailSub
                  ? { ...detailSub, description: ev.summary }
                  : { description: ev.summary }
              }
            />

            <div className={getGridClass(ev.subEvents.length)}>
              {ev.subEvents.map((sub, idx) => (
                <div key={sub.id || sub.name} className="panel">
                  <div className="card__meta mb-sm">
                    <span className="pill pill--crimson">
                      Sub Event {idx + 1}
                    </span>
                    <span className="pill pill--gold">{sub.mat}</span>
                  </div>
                  <h3 className="mb-xs">{sub.name}</h3>
                  <p className="text-sm text-muted mb-xs">
                    <strong>Division:</strong> {sub.division}
                  </p>
                  <p className="text-sm text-muted">
                    <strong>Schedule:</strong> {sub.schedule}
                  </p>
                </div>
              ))}
            </div>
          </SectionBackground>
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
        id="sec-events-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-events-list" bgImage={sections.list?.bgImage}>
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

            <div id="sec-events-calendar" className="mt-xl">
              <EventsCalendar
                events={events}
                eyebrow={sections.calendar?.eyebrow}
                onSelectEvent={(id) => onNavigate(`/events/${id}`)}
              />
            </div>
          </>
        )}
      </SectionBackground>
    </>
  );
}
