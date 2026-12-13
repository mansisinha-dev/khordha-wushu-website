import { EVENTS_LIST } from "../../data/landingNewsEvents";
import EventCardsGrid from "../common/EventCardsGrid";

export default function EventsPreviewSection({
  onOpenCircular,
  onNavigate,
}) {
  const items = EVENTS_LIST.slice(0, 3);

  return (
    <section
      id="sec-events"
      className="section section--bg"
      style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Competitions &amp; Training</span>
          <h2>Events, Camps &amp; Activities</h2>
          <p>
            Explore Past, Current, and Upcoming district championships, coaching
            camps, and community displays.
          </p>
        </div>

        <EventCardsGrid
          items={items}
          onSelectEvent={(id) => onNavigate(`/events/${id}`)}
          onOpenCircular={onOpenCircular}
        />

        <div className="section-foot">
          <a
            href="#/events"
            className="btn btn--primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/events");
            }}
          >
            View More Events &amp; Calendar →
          </a>
        </div>
      </div>
    </section>
  );
}
