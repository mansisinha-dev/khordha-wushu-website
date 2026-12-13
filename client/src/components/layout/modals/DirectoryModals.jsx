import { useState } from "react";
import { getSiteSettings } from "../../../services/siteService";
import { getDojos } from "../../../services/dojosService";
import { getAllMembers } from "../../../services/membersService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { safeUrl } from "../../../utils/safeUrl";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
import Modal from "../Modal";

export function DojoModal({ id, onClose, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
  const dojo = dojos.find((d) => d.id === id) || dojos[0];

  return (
    <Modal
      isOpen
      eyebrow={dojo?.area || "Affiliated Dojo"}
      title={dojo?.name || "Dojo Details"}
      onClose={onClose}
    >
      {loading || error || !dojo ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <img
            src={dojo.image}
            alt={dojo.name}
            className="modal__img"
            loading="lazy"
          />
          <div
            style={{
              display: "flex",
              gap: "0.4rem",
              flexWrap: "wrap",
              marginBottom: "0.75rem",
            }}
          >
            {dojo.disciplines.map((x) => (
              <span key={x} className="pill pill--crimson">
                {x}
              </span>
            ))}
            <span className="pill pill--gold">{dojo.ageGroup}</span>
            <SampleBadge show={dojo.sample} />
          </div>
          <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}>
            <strong>Head Coach:</strong> {dojo.coach}
          </p>
          <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}>
            <strong>Batch Timings:</strong> {dojo.timings}
          </p>
          <p style={{ fontSize: "0.92rem", marginBottom: "0.35rem" }}>
            <strong>Address:</strong> {dojo.address}
          </p>
          {dojo.phone && (
            <p style={{ fontSize: "0.92rem", marginBottom: "0.95rem" }}>
              <strong>Contact Phone:</strong> {dojo.phone}
            </p>
          )}
          <div
            style={{
              display: "flex",
              gap: "0.6rem",
              flexWrap: "wrap",
              marginTop: "0.75rem",
            }}
          >
            {dojo.mapUrl && (
              <a
                href={safeUrl(dojo.mapUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--sm"
              >
                📍 Open in Google Maps
              </a>
            )}
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={() => {
                onClose();
                onNavigate("/contact");
              }}
            >
              Inquire About Joining
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

export function MemberModal({ id, onClose }) {
  const {
    data: members,
    loading,
    error,
    retry,
  } = useAsyncData(getAllMembers, []);
  const m = members.find((x) => x.id === id) || members[0];

  return (
    <Modal
      isOpen
      eyebrow={m?.role || "Official Profile"}
      title={m?.name || "Member Profile"}
      onClose={onClose}
    >
      {loading || error || !m ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              marginBottom: "1rem",
              flexWrap: "wrap",
            }}
          >
            <div
              className="member-avatar"
              style={{
                margin: 0,
                width: "68px",
                height: "68px",
                fontSize: "1.25rem",
              }}
            >
              {m.initials}
            </div>
            <div>
              <div
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  flexWrap: "wrap",
                  marginBottom: "0.35rem",
                }}
              >
                <span className="pill pill--gold">Tenure: {m.tenure}</span>
                <SampleBadge show={m.sample} />
              </div>
              <div style={{ fontSize: "0.88rem", color: "var(--text-muted)" }}>
                📍 {m.location}
              </div>
            </div>
          </div>
          <p style={{ marginBottom: "0.85rem", lineHeight: 1.6 }}>{m.bio}</p>
          <div
            className="panel"
            style={{ padding: "0.85rem", background: "var(--surface-soft)" }}
          >
            <strong style={{ fontSize: "0.82rem", color: "var(--gold)" }}>
              Credentials &amp; Standing
            </strong>
            <p style={{ fontSize: "0.88rem", marginTop: "0.25rem" }}>
              {m.credentials}
            </p>
          </div>
        </>
      )}
    </Modal>
  );
}

export function ShareModal({ onClose }) {
  const { data: settings } = useAsyncData(getSiteSettings);
  const [shareNote, setShareNote] = useState("");
  const siteName =
    settings?.districtName || "Khurda District Wushu Association";
  const shareUrl = window.location.href;
  const copyShareUrl = () => {
    navigator.clipboard?.writeText(shareUrl);
    setShareNote("✓ Link copied to clipboard!");
  };
  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: siteName, url: shareUrl });
        return;
      } catch {
        /* ignore */
      }
    }
    copyShareUrl();
  };

  return (
    <Modal
      isOpen
      eyebrow="Share Website"
      title={siteName}
      onClose={() => {
        setShareNote("");
        onClose();
      }}
    >
      <p
        style={{
          fontSize: "0.92rem",
          color: "var(--text-muted)",
          marginBottom: "0.9rem",
        }}
      >
        Share Khurda&apos;s official Wushu portal with students, parents,
        coaches, and sports officials.
      </p>
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "0.9rem",
          flexWrap: "wrap",
        }}
      >
        <input
          type="text"
          className="input"
          value={shareUrl}
          readOnly
          style={{
            flex: "1 1 180px",
            minWidth: 0,
            borderRadius: "var(--r-box)",
          }}
        />
        <button
          type="button"
          className="btn btn--primary"
          onClick={copyShareUrl}
        >
          Copy Link
        </button>
      </div>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <a
          className="btn btn--outline btn--sm"
          target="_blank"
          rel="noopener noreferrer"
          href={safeUrl(
            `https://wa.me/?text=${encodeURIComponent(`Explore ${siteName}: ${shareUrl}`)}`,
          )}
        >
          Share on WhatsApp
        </a>
        <button
          type="button"
          className="btn btn--outline btn--sm"
          onClick={nativeShare}
        >
          Device Share Sheet
        </button>
      </div>
      {shareNote && (
        <p
          style={{
            fontSize: "0.82rem",
            color: "var(--success)",
            marginTop: "0.65rem",
            fontWeight: 600,
          }}
        >
          {shareNote}
        </p>
      )}
    </Modal>
  );
}
