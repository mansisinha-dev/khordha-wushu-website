import { getEvents } from "../../services/eventsService";
import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import EventCardsGrid from "../common/EventCardsGrid";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";

export default function EventsPreviewSection({ onOpenCircular, onNavigate }) {
  const { data: events, loading, error, retry } = useAsyncData(getEvents, []);
  const { data: homeContent } = useAsyncData(() => getPageContent("home"));
  const sec = homeContent?.sections?.events;
  const items = events.slice(0, 3);

  return (
    <SectionBackground id="sec-events" bgImage={sec?.bgImage}>
      <SectionHead content={sec} />

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <EventCardsGrid
          items={items}
          onSelectEvent={(id) => onNavigate(`/events/${id}`)}
          onOpenCircular={onOpenCircular}
        />
      )}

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
    </SectionBackground>
  );
}
