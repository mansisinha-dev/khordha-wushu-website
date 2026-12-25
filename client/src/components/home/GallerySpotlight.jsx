import { useEffect, useState } from "react";
import Icon from "../common/Icon";
import SiteImage from "../common/SiteImage";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)
  );
}

export default function GallerySpotlight({ albums = [], onOpenPhoto }) {
  const [idx, setIdx] = useState(0);
  const [visitorPaused, setVisitorPaused] = useState(prefersReducedMotion);
  const paused = visitorPaused;

  const photos = albums.flatMap((album) =>
    album.photos.map((photo, photoIdx) => ({
      ...photo,
      albumId: album.id,
      photoIdx,
      albumTitle: album.title,
    })),
  );

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq?.addEventListener) return undefined;
    const onChange = (e) => {
      if (e.matches) setVisitorPaused(true);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || prefersReducedMotion() || photos.length < 2) {
      return undefined;
    }
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % photos.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [paused, photos.length]);

  if (photos.length === 0) return null;

  const activeIdx = idx % photos.length;
  const stepSlide = (delta, e) => {
    e.stopPropagation();
    setIdx((prev) => (prev + delta + photos.length) % photos.length);
  };

  const progressPct = Math.round(((activeIdx + 1) / photos.length) * 100);

  return (
    <div className="gallery-spotlight">
      {photos.map((photo, i) => (
        <button
          key={photo.id}
          type="button"
          className={`gallery-slide${i === activeIdx ? " is-active" : ""}`}
          onClick={() => onOpenPhoto(photo.albumId, photo.photoIdx)}
        >
          <SiteImage src={photo.src} alt={photo.title} />
          <div className="gallery-slide__overlay">
            <div className="flex-row mb-xs">
              <span className="pill pill--gold">Featured Moment</span>
              <span className="pill spotlight-album-pill">
                {photo.albumTitle}
              </span>
            </div>
            <h3 className="spotlight-title">{photo.title}</h3>
            <p className="spotlight-caption">{photo.caption}</p>
          </div>
        </button>
      ))}

      <div className="gallery-spotlight__controls">
        <button
          type="button"
          className="btn btn--sm spotlight-pause-btn"
          aria-pressed={visitorPaused}
          onClick={(e) => {
            e.stopPropagation();
            setVisitorPaused((prev) => !prev);
          }}
        >
          {visitorPaused ? (
            <>
              <Icon name="play" size={13} /> Resume
            </>
          ) : (
            <>
              <Icon name="pause" size={13} /> Pause
            </>
          )}
        </button>
        <button
          type="button"
          className="icon-btn spotlight-arrow"
          aria-label="Previous Slide"
          onClick={(e) => stepSlide(-1, e)}
        >
          ‹
        </button>
        <button
          type="button"
          className="icon-btn spotlight-arrow"
          aria-label="Next Slide"
          onClick={(e) => stepSlide(1, e)}
        >
          ›
        </button>
      </div>

      <div className="gallery-spotlight__dots">
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className={`g-dot${i === activeIdx ? " is-active" : ""}`}
            aria-label={`View slide ${i + 1}`}
            onClick={(e) => {
              e.stopPropagation();
              setIdx(i);
            }}
          />
        ))}
      </div>

      <div className="gallery-progress" style={{ width: `${progressPct}%` }} />
    </div>
  );
}
