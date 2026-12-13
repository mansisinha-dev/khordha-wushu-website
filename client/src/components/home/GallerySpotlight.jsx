import { useEffect, useState } from "react";
import { GALLERY_ALBUMS } from "../../data/landingShowcase";

const SPOTLIGHT_PHOTOS = GALLERY_ALBUMS.flatMap((album) =>
  album.photos.map((photo, photoIdx) => ({
    ...photo,
    albumId: album.id,
    photoIdx,
    albumTitle: album.title,
  })),
);

export default function GallerySpotlight({ onOpenPhoto }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || SPOTLIGHT_PHOTOS.length < 2) return undefined;
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % SPOTLIGHT_PHOTOS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [paused]);

  const stepSlide = (delta, e) => {
    e.stopPropagation();
    setIdx(
      (prev) =>
        (prev + delta + SPOTLIGHT_PHOTOS.length) % SPOTLIGHT_PHOTOS.length,
    );
  };

  const progressPct = Math.round(((idx + 1) / SPOTLIGHT_PHOTOS.length) * 100);

  return (
    <div
      className="gallery-spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SPOTLIGHT_PHOTOS.map((photo, i) => (
        <div
          key={photo.id}
          className={`gallery-slide${i === idx ? " is-active" : ""}`}
          onClick={() => onOpenPhoto(photo.albumId, photo.photoIdx)}
        >
          <img src={photo.src} alt={photo.title} />
          <div className="gallery-slide__overlay">
            <div
              style={{
                display: "flex",
                gap: "0.45rem",
                flexWrap: "wrap",
                marginBottom: "0.4rem",
              }}
            >
              <span className="pill pill--gold">Featured Moment</span>
              <span
                className="pill"
                style={{
                  background: "rgba(255,255,255,0.16)",
                  color: "#fff",
                  borderColor: "rgba(255,255,255,0.25)",
                }}
              >
                {photo.albumTitle}
              </span>
            </div>
            <h3 style={{ color: "#fff" }}>{photo.title}</h3>
            <p
              style={{
                fontSize: "0.86rem",
                color: "rgba(255,255,255,0.85)",
                maxWidth: "620px",
                marginTop: "0.2rem",
              }}
            >
              {photo.caption}
            </p>
          </div>
        </div>
      ))}

      <div className="gallery-spotlight__controls">
        <button
          type="button"
          className="icon-btn"
          aria-label="Previous Slide"
          style={{
            background: "rgba(11,15,23,0.72)",
            color: "#fff",
            borderColor: "rgba(255,255,255,0.25)",
          }}
          onClick={(e) => stepSlide(-1, e)}
        >
          ‹
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label="Next Slide"
          style={{
            background: "rgba(11,15,23,0.72)",
            color: "#fff",
            borderColor: "rgba(255,255,255,0.25)",
          }}
          onClick={(e) => stepSlide(1, e)}
        >
          ›
        </button>
      </div>

      <div className="gallery-spotlight__dots">
        {SPOTLIGHT_PHOTOS.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className={`g-dot${i === idx ? " is-active" : ""}`}
            aria-label={`Slide ${i + 1}`}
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
