import { getAnnouncements, getNewsItems } from "../../../services/newsService";
import { getEvents } from "../../../services/eventsService";
import { getRecognitions } from "../../../services/recognitionsService";
import { getAchievements } from "../../../services/achievementsService";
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
      eyebrow={ann?.badge || ""}
      title={ann?.docTitle || ""}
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
          {ann.attachmentUrl && (
            <SiteImage
              src={ann.attachmentUrl}
              alt={ann.docTitle}
              className="modal__img"
            />
          )}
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
      eyebrow={
        item ? (item.isRecent ? "Most Recent News" : "District News") : ""
      }
      title={item?.title || ""}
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
    <Modal isOpen eyebrow={eyebrow} title={ev?.title || ""} onClose={onClose}>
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

export function RecognitionCertificateModal({ id, onClose, onNavigate }) {
  const {
    data: recognitions,
    loading,
    error,
    retry,
  } = useAsyncData(getRecognitions, []);
  const rec = recognitions.find((r) => r.id === id) || recognitions[0];
  const cert = rec?.certificatePlaceholder || {};

  return (
    <Modal
      isOpen
      eyebrow={cert.eyebrow || ""}
      title={rec?.body || ""}
      onClose={onClose}
    >
      {loading || error || !rec ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="cert-sheet text-left">
          <div className="flex-between mb-md">
            <span className="pill pill--gold">{cert.refLabel || ""}</span>
            <SampleBadge show={rec.sample} />
          </div>
          {cert.title && <h4 className="mb-sm">{cert.title}</h4>}
          {cert.certificateImage && (
            <SiteImage
              src={cert.certificateImage}
              alt={cert.title || rec.body}
              className="modal__img"
            />
          )}
          <p className="text-md text-muted lh-relaxed mb-md">{rec.summary}</p>
          <hr className="modal__divider" />
          <p className="text-sm mb-xs">
            <strong>Validity:</strong> {cert.validityLabel || ""}
          </p>
          <p className="text-sm mb-sm">
            <strong>Signatory:</strong> {cert.signatoryLabel || ""}
          </p>
          {cert.note && <p className="text-xs text-muted mb-md">{cert.note}</p>}
          {onNavigate && (
            <div className="flex-row--md">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate("/news");
                }}
              >
                Read Related News
              </button>
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate("/events");
                }}
              >
                Explore Events
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate("/gallery");
                }}
              >
                View Gallery
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

export function AchievementModal({ id, onClose, onNavigate }) {
  const {
    data: achievements,
    loading,
    error,
    retry,
  } = useAsyncData(getAchievements, []);
  const ach = achievements.find((a) => a.id === id) || achievements[0];

  return (
    <Modal
      isOpen
      eyebrow={ach ? `${ach.level} · ${ach.medal}` : ""}
      title={ach?.tournament || ""}
      onClose={onClose}
    >
      {loading || error || !ach ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="cert-sheet text-left">
          <div className="flex-between mb-md">
            <span className="pill pill--gold">{ach.disciplineType}</span>
            <SampleBadge show={ach.sample} />
            <span className="pill pill--crimson">{ach.ageGroup}</span>
          </div>
          <p className="text-sm mb-xs">
            <strong>Athlete / Squad:</strong> {ach.athlete}
          </p>
          <p className="text-sm mb-xs">
            <strong>Event / Weight Class:</strong> {ach.eventClass}
          </p>
          <p className="text-sm mb-xs">
            <strong>Category &amp; Year:</strong> {ach.category} · {ach.year}
          </p>
          {ach.certificateImage && (
            <SiteImage
              src={ach.certificateImage}
              alt={ach.tournament}
              className="modal__img"
            />
          )}
          <hr className="modal__divider" />
          <p className="text-xs text-muted mb-md">
            {ach.sample
              ? "Sample placeholder — confirmed athlete, training centre, and coach records will be published once provided by Khurda District Wushu Association."
              : "Recorded district achievement entry."}
          </p>
          <div className="flex-row--md">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => {
                onClose();
                onNavigate("/news");
              }}
            >
              Read Related News
            </button>
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => {
                onClose();
                onNavigate("/events");
              }}
            >
              Explore Events
            </button>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => {
                onClose();
                onNavigate("/gallery");
              }}
            >
              View Gallery
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
