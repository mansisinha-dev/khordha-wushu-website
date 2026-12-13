import {
  getGalleryAlbums,
  getHighlightVideos,
} from "../../../services/galleryService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { safeUrl } from "../../../utils/safeUrl";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
import Modal from "../Modal";

export function PhotoModal({ albumId, photoIdx, onSelectPhoto, onClose }) {
  const {
    data: albums,
    loading,
    error,
    retry,
  } = useAsyncData(getGalleryAlbums, []);
  const album = albums.find((a) => a.id === albumId) || albums[0];
  const idx = photoIdx ?? 0;
  const photo = album?.photos?.[idx] || album?.photos?.[0];

  return (
    <Modal
      isOpen
      eyebrow={album ? `Sub Gallery · ${album.title}` : "Gallery"}
      title={photo?.title || "Gallery Photo"}
      onClose={onClose}
    >
      {loading || error || !album || !photo ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <img src={photo.src} alt={photo.title} className="modal__img" />
          <div className="card__meta" style={{ marginBottom: "0.55rem" }}>
            <span className="pill pill--gold">{photo.event}</span>
            <span className="pill">{photo.date}</span>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.94rem" }}>
            {photo.caption}
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "1rem",
            }}
          >
            <button
              type="button"
              className="btn btn--sm btn--outline"
              disabled={idx === 0}
              onClick={() => onSelectPhoto(album.id, idx - 1)}
            >
              ← Previous Photo
            </button>
            <span
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                alignSelf: "center",
              }}
            >
              {idx + 1} / {album.photos.length}
            </span>
            <button
              type="button"
              className="btn btn--sm btn--outline"
              disabled={idx >= album.photos.length - 1}
              onClick={() => onSelectPhoto(album.id, idx + 1)}
            >
              Next Photo →
            </button>
          </div>
        </>
      )}
    </Modal>
  );
}

export function VideoModal({ id, onClose }) {
  const {
    data: videos,
    loading,
    error,
    retry,
  } = useAsyncData(getHighlightVideos, []);
  const vid = videos.find((v) => v.id === id) || videos[0];
  const safeVideo = vid?.videoUrl ? safeUrl(vid.videoUrl, "") : "";

  return (
    <Modal
      isOpen
      eyebrow="Championship Video"
      title={vid?.title || "Video"}
      onClose={onClose}
    >
      {loading || error || !vid ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <div
            style={{
              position: "relative",
              borderRadius: "var(--r-box)",
              overflow: "hidden",
              marginBottom: "0.9rem",
              background: "#000",
            }}
          >
            {safeVideo ? (
              <iframe
                title={vid.title}
                src={safeVideo}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "100%",
                  height: "320px",
                  border: 0,
                  display: "block",
                }}
              />
            ) : (
              <>
                <img
                  src={vid.thumb}
                  alt={vid.title}
                  loading="lazy"
                  style={{
                    width: "100%",
                    maxHeight: "300px",
                    objectFit: "cover",
                    opacity: 0.72,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    color: "#fff",
                    textAlign: "center",
                    padding: "1rem",
                  }}
                >
                  <span
                    className="pill"
                    style={{
                      background: "rgba(0,0,0,0.72)",
                      color: "#fff",
                      borderColor: "rgba(255,255,255,0.28)",
                    }}
                  >
                    Video coming soon
                  </span>
                </div>
              </>
            )}
          </div>
          <div
            style={{
              display: "flex",
              gap: "0.4rem",
              marginBottom: "0.5rem",
              flexWrap: "wrap",
            }}
          >
            <SampleBadge show={vid.sample} />
          </div>
          <p
            style={{
              fontSize: "0.94rem",
              color: "var(--text-muted)",
              marginBottom: "0.75rem",
            }}
          >
            {vid.description}
          </p>
          <div className="panel" style={{ padding: "0.85rem" }}>
            <strong style={{ fontSize: "0.84rem" }}>
              Video Highlights &amp; Timestamps
            </strong>
            <ul
              style={{
                margin: "0.4rem 0 0 1.1rem",
                fontSize: "0.86rem",
                color: "var(--text-muted)",
              }}
            >
              {vid.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </Modal>
  );
}
