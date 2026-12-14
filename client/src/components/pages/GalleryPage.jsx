import { useState } from "react";
import { getGalleryData } from "../../services/galleryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SiteImage from "../common/SiteImage";
import GallerySpotlight from "../home/GallerySpotlight";

function AlbumCards({ albums, onNavigate }) {
  return (
    <div className="grid grid--2">
      {albums.map((alb) => (
        <a
          key={alb.id}
          href={`#/gallery/${alb.id}`}
          className="card card--clickable card--gallery"
          onClick={(e) => {
            e.preventDefault();
            onNavigate(`/gallery/${alb.id}`);
          }}
        >
          <div className="card__media">
            <span className="pill pill--gold card__badge-tl">
              {alb.count} Photos
            </span>
            <SiteImage src={alb.cover} alt={alb.title} />
          </div>
          <div className="card__body">
            <SampleBadge show={alb.sample} />
            <h3>{alb.title}</h3>
            <p className="card__desc">{alb.subtitle}</p>
            <div className="card__foot">
              <span className="btn btn--sm btn--outline">
                Open Sub Gallery →
              </span>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}

function VideoCards({ videos, onOpenVideo }) {
  return (
    <div className="grid grid--3">
      {videos.map((vid) => (
        <button
          key={vid.id}
          type="button"
          className="card card--clickable card--gallery"
          onClick={() => onOpenVideo(vid.id)}
        >
          <div className="card__media">
            <span className="pill pill--crimson card__badge-tl">
              {vid.videoUrl ? `▶ ${vid.duration}` : "Video coming soon"}
            </span>
            {vid.videoUrl && (
              <div className="gallery-play-center">
                <span>▶</span>
              </div>
            )}
            <SiteImage src={vid.thumb} alt={vid.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span>🎥 Highlight Video</span>
              <SampleBadge show={vid.sample} />
              <span>{vid.date}</span>
            </div>
            <h3>{vid.title}</h3>
            <p className="card__desc">{vid.description}</p>
            <div className="card__foot">
              {vid.videoUrl ? (
                <span className="btn btn--sm btn--primary">Play Video ▶</span>
              ) : (
                <span className="pill">Video coming soon</span>
              )}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

export default function GalleryPage({
  albumId,
  onOpenPhoto,
  onOpenVideo,
  onNavigate,
}) {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const { data: gallery, loading, error, retry } = useAsyncData(getGalleryData);
  const { data: listContent } = usePageContent("gallery");
  const { data: detailContent } = usePageContent("galleryDetail");
  const hero = listContent?.hero;
  const sections = listContent?.sections || {};
  const albums = gallery?.albums || [];
  const videos = gallery?.videos || [];
  const q = search.trim().toLowerCase();

  const filteredAlbums = albums.filter(
    (alb) =>
      !q ||
      `${alb.title} ${alb.subtitle} ${alb.photos.map((p) => `${p.title} ${p.caption}`).join(" ")}`
        .toLowerCase()
        .includes(q),
  );
  const filteredVideos = videos.filter(
    (vid) => !q || `${vid.title} ${vid.description}`.toLowerCase().includes(q),
  );

  if (albumId) {
    if (loading || error) {
      return (
        <section className="section">
          <div className="container">
            <AsyncState loading={loading} error={error} onRetry={retry} />
          </div>
        </section>
      );
    }
    const album = albums.find((a) => a.id === albumId);
    if (album) {
      return (
        <>
          <PageHero
            crumb={detailContent?.hero?.crumb}
            title={album.title}
            subtitle={[album.subtitle, detailContent?.hero?.photoHint]
              .filter(Boolean)
              .join(" · ")}
            bgImage={album.cover}
            onNavigate={onNavigate}
          />
          <SectionBackground>
            <div className="toolbar toolbar--start">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => onNavigate("/gallery")}
              >
                ← Back to Gallery Albums
              </button>
            </div>
            <div className="grid grid--2">
              {album.photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  className="card card--clickable card--gallery"
                  onClick={() => onOpenPhoto(album.id, idx)}
                >
                  <div className="card__media">
                    <span className="pill pill--gold card__badge-tl">
                      {photo.date}
                    </span>
                    <SiteImage src={photo.src} alt={photo.title} />
                  </div>
                  <div className="card__body">
                    <div className="card__meta">
                      <span>{photo.event}</span>
                    </div>
                    <h3>{photo.title}</h3>
                    <p className="card__desc">{photo.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </SectionBackground>
        </>
      );
    }
  }

  return (
    <>
      <PageHero
        id="sec-gallery-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-gallery-list" bgImage={sections.list?.bgImage}>
        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <>
            <GallerySpotlight albums={albums} onOpenPhoto={onOpenPhoto} />

            <div className="toolbar">
              <input
                type="search"
                className="input input--search-wide"
                aria-label="Search gallery albums and videos"
                placeholder="Search albums, photos, or videos..."
                maxLength={80}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className={`tab-btn${tab === "all" ? " is-active" : ""}`}
                onClick={() => setTab("all")}
              >
                All Media ({filteredAlbums.length + filteredVideos.length})
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "albums" ? " is-active" : ""}`}
                onClick={() => setTab("albums")}
              >
                📷 Photo Sub Galleries ({filteredAlbums.length})
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "videos" ? " is-active" : ""}`}
                onClick={() => setTab("videos")}
              >
                🎥 Videos ({filteredVideos.length})
              </button>
            </div>

            {tab !== "videos" && filteredAlbums.length > 0 && (
              <div className={tab === "all" ? "mb-xl" : undefined}>
                {tab === "all" && (
                  <h3 className="mb-md">Photo Sub Galleries</h3>
                )}
                <AlbumCards albums={filteredAlbums} onNavigate={onNavigate} />
              </div>
            )}

            {tab !== "albums" && filteredVideos.length > 0 && (
              <div>
                {tab === "all" && <h3 className="mb-md">Highlight Videos</h3>}
                <VideoCards videos={filteredVideos} onOpenVideo={onOpenVideo} />
              </div>
            )}

            {((tab === "all" &&
              filteredAlbums.length === 0 &&
              filteredVideos.length === 0) ||
              (tab === "albums" && filteredAlbums.length === 0) ||
              (tab === "videos" && filteredVideos.length === 0)) && (
              <EmptyState
                icon="📷"
                title="No Matching Media"
                message="Try clearing your search or switching between Photo Sub Galleries and Videos."
              />
            )}
          </>
        )}
      </SectionBackground>
    </>
  );
}
