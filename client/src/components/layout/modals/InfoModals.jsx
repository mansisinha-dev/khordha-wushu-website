import { getAnnouncements, getNewsItems } from "../../../services/newsService";
import { getEvents } from "../../../services/eventsService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
import SiteImage from "../../common/SiteImage";
import Modal from "../Modal";

export function AnnouncementModal({ id, onClose }) {
  const {
    data: items,
    loading,
    error,
    retry,
  } = useAsyncData(getAnnouncements, []);
  const ann = items.find((a) => a.id === id) || items[0];

  return (
    <Modal
      isOpen
      eyebrow={ann?.badge || "Notice"}
      title={ann?.docTitle || "Announcement"}
      onClose={onClose}
    >
      {loading || error || !ann ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="cert-sheet text-left">
          <div className="flex-between mb-sm">
            <span className="pill pill--crimson">Ref: {ann.docCode}</span>
            <SampleBadge show={ann.sample} />
            <span className="pill">{ann.displayDate}</span>
          </div>
          <p className="fw-bold mb-sm">{ann.text}</p>
          <p className="text-md text-muted lh-relaxed">{ann.details}</p>
        </div>
      )}
    </Modal>
  );
}

export function NewsModal({ id, onClose }) {
  const { data: items, loading, error, retry } = useAsyncData(getNewsItems, []);
  const item = items.find((n) => n.id === id) || items[0];

  return (
    <Modal
      isOpen
      eyebrow={item?.isRecent ? "Most Recent News" : "District News"}
      title={item?.title || "District News"}
      onClose={onClose}
    >
      {loading || error || !item ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <SiteImage src={item.image} alt={item.title} className="modal__img" />
          <div className="card__meta mb-md">
            <span className="pill pill--gold">
              Published: {item.displayDate}
            </span>
            <SampleBadge show={item.sample} />
            <span className="pill">Khurda District Wushu</span>
          </div>
          <p className="lh-relaxed">{item.body}</p>
        </>
      )}
    </Modal>
  );
}

export function EventCircularModal({ id, mode, onClose }) {
  const { data: events, loading, error, retry } = useAsyncData(getEvents, []);
  const ev = events.find((e) => e.id === id) || events[0];
  const eyebrow =
    mode === "circular"
      ? ev?.sample
        ? "Sample Circular Document"
        : "Event Circular Document"
      : "Event & Sub-Events Schedule";

  return (
    <Modal
      isOpen
      eyebrow={eyebrow}
      title={ev?.title || "Event Details"}
      onClose={onClose}
    >
      {loading || error || !ev ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="cert-sheet text-left">
          <div className="flex-between mb-md">
            <span className="pill pill--gold">{ev.circularCode}</span>
            <SampleBadge show={ev.sample} />
            <span className="pill pill--crimson">
              {ev.type} · {ev.status.toUpperCase()}
            </span>
          </div>
          <p className="mb-xs">
            <strong>Dates:</strong> {ev.displayDate}
          </p>
          <p className="mb-sm">
            <strong>Venue:</strong> {ev.venue}
          </p>
          <p className="text-md text-muted lh-relaxed">{ev.circularNotes}</p>
          <hr className="modal__divider" />
          <strong className="text-sm">
            Included Sub Events ({ev.subEvents.length}):
          </strong>
          <ul className="modal__sublist">
            {ev.subEvents.map((sub) => (
              <li key={sub.id || sub.name} className="mb-xs">
                <strong>{sub.name}</strong> — {sub.division} ({sub.schedule} ·{" "}
                {sub.mat})
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}
