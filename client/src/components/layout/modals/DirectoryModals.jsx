import { useState } from "react";
import { getSiteSettings } from "../../../services/siteService";
import { getDojos } from "../../../services/dojosService";
import { getAllMembers } from "../../../services/membersService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { usePageContent } from "../../../hooks/usePageContent";
import { safeUrl } from "../../../utils/safeUrl";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
import SiteImage from "../../common/SiteImage";
import Icon from "../../common/Icon";
import Modal from "../Modal";

export function DojoModal({ id, onClose, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
  const dojo = dojos.find((d) => d.id === id) || dojos[0];

  return (
    <Modal
      isOpen
      eyebrow={dojo?.area || ""}
      title={dojo?.name || ""}
      onClose={onClose}
    >
      {loading || error || !dojo ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <SiteImage src={dojo.image} alt={dojo.name} className="modal__img" />
          <div className="flex-row mb-md">
            {dojo.disciplines.map((x) => (
              <span key={x} className="pill pill--crimson">
                {x}
              </span>
            ))}
            <span className="pill pill--gold">{dojo.ageGroup}</span>
            <SampleBadge show={dojo.sample} />
          </div>
          <p className="text-md mb-xs">
            <strong>Head Coach:</strong> {dojo.coach}
          </p>
          <p className="text-md mb-xs">
            <strong>Batch Timings:</strong> {dojo.timings}
          </p>
          <p className="text-md mb-xs">
            <strong>Address:</strong> {dojo.address}
          </p>
          {dojo.phone && (
            <p className="text-md mb-lg">
              <strong>Contact Phone:</strong> {dojo.phone}
            </p>
          )}
          <div className="flex-row--md mt-md">
            {dojo.mapUrl ? (
              <a
                href={safeUrl(dojo.mapUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--primary btn--sm"
              >
                <Icon name="mapPin" size={14} /> Open in Google Maps
              </a>
            ) : (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                disabled
                title="Google Maps link pending association confirmation"
              >
                <Icon name="mapPin" size={14} /> Map Link Pending
              </button>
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
      eyebrow={m?.role || ""}
      title={m?.name || ""}
      onClose={onClose}
    >
      {loading || error || !m ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <div className="flex-row gap-md mb-lg">
            <div className="member-avatar member-avatar--lg">
              {m.photo ? (
                <img
                  src={safeUrl(m.photo, "")}
                  alt={m.name}
                  className="member-avatar__img"
                />
              ) : (
                m.initials
              )}
            </div>
            <div>
              <div className="flex-row--sm mb-xs">
                <span className="pill pill--gold">Tenure: {m.tenure}</span>
                <SampleBadge show={m.sample} />
              </div>
              <div className="text-sm text-muted">
                <Icon name="mapPin" size={13} /> {m.location}
              </div>
            </div>
          </div>
          <p className="mb-md lh-relaxed">{m.bio}</p>
          <div className="panel modal__subpanel">
            <strong className="testimonial-role">
              Credentials &amp; Standing
            </strong>
            <p className="text-sm mt-xs">{m.credentials}</p>
          </div>
        </>
      )}
    </Modal>
  );
}

export function ShareModal({ onClose }) {
  const { data: settings } = useAsyncData(getSiteSettings);
  const { data: shareContent } = usePageContent("shareModal");
  const [shareNote, setShareNote] = useState("");
  const siteName = settings?.districtName || "";
  const shareUrl = window.location.href;

  const copyShareUrl = () => {
    navigator.clipboard?.writeText(shareUrl);
    setShareNote("Link copied to clipboard!");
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
      eyebrow={shareContent?.eyebrow || ""}
      title={siteName}
      onClose={() => {
        setShareNote("");
        onClose();
      }}
    >
      {shareContent?.description && (
        <p className="text-md text-muted mb-lg">{shareContent.description}</p>
      )}
      <label htmlFor="shareLinkInput" className="form-label">
        Portal Link
      </label>
      <div className="flex-row mb-lg">
        <input
          id="shareLinkInput"
          type="text"
          className="input share-input"
          value={shareUrl}
          readOnly
        />
        <button
          type="button"
          className="btn btn--primary"
          onClick={copyShareUrl}
        >
          Copy Link
        </button>
      </div>
      <div className="flex-row--md">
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
      {shareNote && <p className="share-status">{shareNote}</p>}
    </Modal>
  );
}
