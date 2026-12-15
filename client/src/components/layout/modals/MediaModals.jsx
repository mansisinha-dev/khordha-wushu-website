import {
  getGalleryAlbums,
  getHighlightVideos,
} from "../../../services/galleryService";
import { useAsyncData } from "../../../hooks/useAsyncData";
import { getDirectVideoUrl, getYouTubeEmbedUrl } from "../../../utils/safeUrl";
import AsyncState from "../../common/AsyncState";
import SampleBadge from "../../common/SampleBadge";
import SiteImage from "../../common/SiteImage";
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
      eyebrow={album ? `Sub Gallery · ${album.title}` : ""}
      title={photo?.title || ""}
      onClose={onClose}
    >
      {loading || error || !album || !photo ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <SiteImage src={photo.src} alt={photo.title} className="modal__img" />
          <div className="card__meta mb-sm">
            <span className="pill pill--gold">{photo.event}</span>
            <span className="pill">{photo.date}</span>
          </div>
          <p className="text-muted text-md">{photo.caption}</p>
          <div className="flex-between mt-lg">
            <button
              type="button"
              className="btn btn--sm btn--outline"
              disabled={idx === 0}
              onClick={() => onSelectPhoto(album.id, idx - 1)}
            >
              ← Previous Photo
            </button>
            <span className="text-xs text-muted align-self-center">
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
  const safeYoutube = vid?.videoUrl ? getYouTubeEmbedUrl(vid.videoUrl) : "";
  const safeDirectVideo =
    !safeYoutube && vid?.videoUrl ? getDirectVideoUrl(vid.videoUrl) : "";

  return (
    <Modal
      isOpen
      eyebrow={vid ? "Championship Video" : ""}
      title={vid?.title || ""}
      onClose={onClose}
    >
      {loading || error || !vid ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <div className="video-stage">
            {safeYoutube ? (
              <iframe
                title={vid.title}
                src={safeYoutube}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="video-stage__frame"
              />
            ) : safeDirectVideo ? (
              <video
                controls
                preload="metadata"
                poster={vid.thumb}
                src={safeDirectVideo}
                className="video-stage__frame"
              />
            ) : (
              <>
                <SiteImage
                  src={vid.thumb}
                  alt={vid.title}
                  className="video-stage__thumb"
                />
                <div className="video-stage__overlay">
                  <span className="pill video-stage__pill">
                    Video coming soon
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="flex-row mb-sm">
            <SampleBadge show={vid.sample} />
          </div>
          <p className="text-md text-muted mb-md">{vid.description}</p>
          <div className="panel modal__subpanel">
            <strong className="text-sm">
              Video Highlights &amp; Timestamps
            </strong>
            <ul className="modal__sublist">
              {vid.highlights.map((h) => (
                <li key={h.id}>{h.text}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </Modal>
  );
}
