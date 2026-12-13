import {
  ANNOUNCEMENTS,
  EVENTS_LIST,
  NEWS_ITEMS,
} from "../../../data/landingNewsEvents";
import SampleBadge from "../../common/SampleBadge";
import Modal from "../Modal";

export function AnnouncementModal({ id, onClose }) {
  const ann = ANNOUNCEMENTS.find((a) => a.id === id) || ANNOUNCEMENTS[0];
  return (
    <Modal isOpen eyebrow={ann.badge} title={ann.docTitle} onClose={onClose}>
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
    </Modal>
  );
}

export function NewsModal({ id, onClose }) {
  const item = NEWS_ITEMS.find((n) => n.id === id) || NEWS_ITEMS[0];
  return (
    <Modal
      isOpen
      eyebrow={item.isRecent ? "Most Recent News" : "District News"}
      title={item.title}
      onClose={onClose}
    >
      <img src={item.image} alt={item.title} className="modal__img" />
      <div className="card__meta" style={{ marginBottom: "0.7rem" }}>
        <span className="pill pill--gold">Published: {item.date}</span>
        <SampleBadge show={item.sample} />
        <span className="pill">Khurda District Wushu</span>
      </div>
      <p style={{ lineHeight: 1.65, color: "var(--text)" }}>{item.body}</p>
    </Modal>
  );
}

export function EventCircularModal({ id, mode, onClose }) {
  const ev = EVENTS_LIST.find((e) => e.id === id) || EVENTS_LIST[0];
  const eyebrow =
    mode === "circular"
      ? "Official Circular Document"
      : "Event & Sub-Events Schedule";
  return (
    <Modal isOpen eyebrow={eyebrow} title={ev.title} onClose={onClose}>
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
            <li key={sub.name} style={{ marginBottom: "0.3rem" }}>
              <strong>{sub.name}</strong> — {sub.division} ({sub.schedule} ·{" "}
              {sub.mat})
            </li>
          ))}
        </ul>
      </div>
    </Modal>
  );
}
