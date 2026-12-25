import { useState } from "react";
import { getGalleryData } from "../../services/galleryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SiteImage from "../common/SiteImage";
import GallerySpotlight from "../home/GallerySpotlight";

function AlbumCards({ albums, onNavigate }) {
  return (
    <div className="grid grid--2">
      {albums.map((alb) => (
        <article key={alb.id} className="card card--gallery">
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
              <a
                href={`#/gallery/${alb.id}`}
                className="btn btn--sm btn--outline"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/gallery/${alb.id}`);
                }}
              >
                Open Sub Gallery →
              </a>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function PhotoGrid({ photos, onOpenPhoto }) {
  return (
    <div className="grid grid--3">
      {photos.map((photo) => (
        <article key={photo.id} className="card card--gallery">
          <div className="card__media">
            <span className="pill pill--gold card__badge-tl">{photo.date}</span>
            <SiteImage src={photo.src} alt={photo.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span>{photo.albumTitle}</span>
              <SampleBadge show={photo.sample} />
            </div>
            <h3>{photo.title}</h3>
            <p className="card__desc">{photo.caption}</p>
            <div className="card__foot">
              <button
                type="button"
                className="btn btn--sm btn--outline"
                onClick={() => onOpenPhoto(photo.albumId, photo.photoIdx)}
              >
                <Icon name="camera" size={14} /> View Photo
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function VideoCards({ videos, onOpenVideo }) {
  return (
    <div className="grid grid--3">
      {videos.map((vid) => (
        <article key={vid.id} className="card card--gallery">
          <div className="card__media">
            <span className="pill pill--crimson card__badge-tl">
              {vid.videoUrl ? vid.duration : "Video coming soon"}
            </span>
            <SiteImage src={vid.thumb} alt={vid.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span>
                <Icon name="video" size={14} /> Highlight Video
              </span>
              <SampleBadge show={vid.sample} />
              <span>{vid.date}</span>
            </div>
            <h3>{vid.title}</h3>
            <p className="card__desc">{vid.description}</p>
            <div className="card__foot">
              <button
                type="button"
                className={`btn btn--sm ${vid.videoUrl ? "btn--primary" : "btn--outline"}`}
                onClick={() => onOpenVideo(vid.id)}
              >
                {vid.videoUrl ? "Play Video" : "Video Details"}
              </button>
            </div>
          </div>
        </article>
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
            <PhotoGrid
              photos={album.photos.map((ph, photoIdx) => ({
                ...ph,
                albumId: album.id,
                albumTitle: album.title,
                sample: album.sample,
                photoIdx,
              }))}
              onOpenPhoto={onOpenPhoto}
            />
          </SectionBackground>
        </>
      );
    }
  }

  const allPhotos = albums.flatMap((alb) =>
    (alb.photos || []).map((ph, photoIdx) => ({
      ...ph,
      albumId: alb.id,
      albumTitle: alb.title,
      sample: alb.sample,
      photoIdx,
    })),
  );

  const filteredAlbums = albums.filter(
    (alb) => !q || `${alb.title} ${alb.subtitle}`.toLowerCase().includes(q),
  );
  const filteredPhotos = allPhotos.filter(
    (ph) =>
      !q ||
      `${ph.title} ${ph.caption} ${ph.event} ${ph.albumTitle}`
        .toLowerCase()
        .includes(q),
  );
  const filteredVideos = videos.filter(
    (vid) => !q || `${vid.title} ${vid.description}`.toLowerCase().includes(q),
  );

  const noResults =
    (tab === "all" &&
      !filteredAlbums.length &&
      !filteredPhotos.length &&
      !filteredVideos.length) ||
    (tab === "photos" && !filteredPhotos.length) ||
    (tab === "videos" && !filteredVideos.length) ||
    (tab === "albums" && !filteredAlbums.length);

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
                aria-label="Search gallery content"
                placeholder="Search gallery content..."
                maxLength={80}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button
                type="button"
                className={`tab-btn${tab === "all" ? " is-active" : ""}`}
                onClick={() => setTab("all")}
              >
                All Media (
                {filteredAlbums.length +
                  filteredPhotos.length +
                  filteredVideos.length}
                )
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "photos" ? " is-active" : ""}`}
                onClick={() => setTab("photos")}
              >
                <Icon name="camera" size={14} /> Photo Gallery (
                {filteredPhotos.length})
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "videos" ? " is-active" : ""}`}
                onClick={() => setTab("videos")}
              >
                <Icon name="video" size={14} /> Video Gallery (
                {filteredVideos.length})
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "albums" ? " is-active" : ""}`}
                onClick={() => setTab("albums")}
              >
                <Icon name="layers" size={14} /> Albums ({filteredAlbums.length}
                )
              </button>
            </div>

            {(tab === "all" || tab === "albums") &&
              filteredAlbums.length > 0 && (
                <div className="mb-xl">
                  {tab === "all" && <h3 className="mb-md">Albums</h3>}
                  <AlbumCards albums={filteredAlbums} onNavigate={onNavigate} />
                </div>
              )}

            {(tab === "all" || tab === "photos") &&
              filteredPhotos.length > 0 && (
                <div className="mb-xl">
                  {tab === "all" && <h3 className="mb-md">Photo Gallery</h3>}
                  <PhotoGrid
                    photos={filteredPhotos}
                    onOpenPhoto={onOpenPhoto}
                  />
                </div>
              )}

            {(tab === "all" || tab === "videos") &&
              filteredVideos.length > 0 && (
                <div>
                  {tab === "all" && <h3 className="mb-md">Video Gallery</h3>}
                  <VideoCards
                    videos={filteredVideos}
                    onOpenVideo={onOpenVideo}
                  />
                </div>
              )}

            {noResults && (
              <EmptyState
                icon={<Icon name="camera" size={28} />}
                title="No Matching Media"
                message="Try clearing your search or switching gallery filter buttons."
              />
            )}
          </>
        )}
      </SectionBackground>
    </>
  );
}
