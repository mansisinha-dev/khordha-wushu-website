import { getAnnouncements, getNewsItems } from "../../../services/newsService";
import { getEvents } from "../../../services/eventsService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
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
        <div className="cert-sheet" style={{ textAlign: "left" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginBottom: "0.65rem",
            }}
          >
            <span className="pill pill--crimson">Ref: {ann.docCode}</span>
            <SampleBadge show={ann.sample} />
            <span className="pill">{ann.date}</span>
          </div>
          <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>{ann.text}</p>
          <p
            style={{
              fontSize: "0.92rem",
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            {ann.details}
          </p>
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
          <img src={item.image} alt={item.title} className="modal__img" />
          <div className="card__meta" style={{ marginBottom: "0.7rem" }}>
            <span className="pill pill--gold">Published: {item.date}</span>
            <SampleBadge show={item.sample} />
            <span className="pill">Khurda District Wushu</span>
          </div>
          <p style={{ lineHeight: 1.65, color: "var(--text)" }}>{item.body}</p>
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
      ? "Official Circular Document"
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
        <div className="cert-sheet" style={{ textAlign: "left" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "0.5rem",
              marginBottom: "0.75rem",
            }}
          >
            <span className="pill pill--gold">{ev.circularCode}</span>
            <SampleBadge show={ev.sample} />
            <span className="pill pill--crimson">
              {ev.type} · {ev.status.toUpperCase()}
            </span>
          </div>
          <p style={{ marginBottom: "0.45rem" }}>
            <strong>Dates:</strong> {ev.date}
          </p>
          <p style={{ marginBottom: "0.65rem" }}>
            <strong>Venue:</strong> {ev.venue}
          </p>
          <p
            style={{
              fontSize: "0.92rem",
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            {ev.circularNotes}
          </p>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid var(--border)",
              margin: "0.9rem 0",
            }}
          />
          <strong style={{ fontSize: "0.86rem" }}>
            Included Sub Events ({ev.subEvents.length}):
          </strong>
          <ul
            style={{
              margin: "0.45rem 0 0 1.1rem",
              fontSize: "0.88rem",
              color: "var(--text-muted)",
            }}
          >
            {ev.subEvents.map((sub) => (
              <li key={sub.id || sub.name} style={{ marginBottom: "0.3rem" }}>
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
