import { useEffect, useState } from "react";

export default function GallerySpotlight({ albums = [], onOpenPhoto }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const photos = albums.flatMap((album) =>
    album.photos.map((photo, photoIdx) => ({
      ...photo,
      albumId: album.id,
      photoIdx,
      albumTitle: album.title,
    })),
  );

  useEffect(() => {
    if (paused || photos.length < 2) return undefined;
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
    <div
      className="gallery-spotlight"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {photos.map((photo, i) => (
        <div
          key={photo.id}
          className={`gallery-slide${i === activeIdx ? " is-active" : ""}`}
          onClick={() => onOpenPhoto(photo.albumId, photo.photoIdx)}
        >
          <img src={photo.src} alt={photo.title} loading="lazy" />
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
        {photos.map((photo, i) => (
          <button
            key={photo.id}
            type="button"
            className={`g-dot${i === activeIdx ? " is-active" : ""}`}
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
