import EmptyState from "./EmptyState";
import Icon from "./Icon";
import SampleBadge from "./SampleBadge";
import SiteImage from "./SiteImage";
import { getGridClass } from "../../utils/gridClass";

export function EventStatusPill({ status }) {
  if (status === "upcoming")
    return <span className="pill pill--gold">Upcoming</span>;
  if (status === "ongoing")
    return <span className="pill pill--green">Ongoing</span>;
  return <span className="pill">Completed</span>;
}

export default function EventCardsGrid({
  items,
  onSelectEvent,
  onOpenCircular,
}) {
  if (!items.length) {
    return (
      <EmptyState
        icon={<Icon name="calendar" size={28} />}
        title="No Matching Events or Camps"
        message="No events found under this status or activity filter. Try switching to All Statuses."
      />
    );
  }

  return (
    <div className={getGridClass(items.length)}>
      {items.map((ev) => (
        <article key={ev.id} className="card card--event">
          <div className="card__media">
            <span className="card__badge-tl">
              <EventStatusPill status={ev.status} />
            </span>
            <SiteImage src={ev.image} alt={ev.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span className="pill pill--crimson">{ev.type}</span>
              <SampleBadge show={ev.sample} />
              <span className="fw-bold">
                <Icon name="calendar" size={14} /> {ev.displayDate}
              </span>
            </div>
            <h3>{ev.title}</h3>
            <p className="card__desc">{ev.summary}</p>
            <div className="event-info-strip">
              <span>
                <Icon name="mapPin" size={14} /> {ev.venue}
              </span>
            </div>
            <div className="card__foot">
              <a
                href={`#/events/${ev.id}`}
                className="btn btn--sm btn--primary"
                onClick={(e) => {
                  e.preventDefault();
                  onSelectEvent(ev.id);
                }}
              >
                Sub Events ({ev.subEvents.length}) →
              </a>
              <button
                type="button"
                className="btn btn--sm btn--outline"
                onClick={() => onOpenCircular(ev.id)}
              >
                Circular
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
