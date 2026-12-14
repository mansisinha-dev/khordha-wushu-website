import { useState } from "react";
import { getGalleryData } from "../../services/galleryService";
import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { clickableProps } from "../../utils/a11y";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SiteImage from "../common/SiteImage";
import GallerySpotlight from "../home/GallerySpotlight";

export default function GalleryPage({
  albumId,
  onOpenPhoto,
  onOpenVideo,
  onNavigate,
}) {
  const [tab, setTab] = useState("albums");
  const { data: gallery, loading, error, retry } = useAsyncData(getGalleryData);
  const { data: listContent } = useAsyncData(() => getPageContent("gallery"));
  const { data: detailContent } = useAsyncData(() =>
    getPageContent("galleryDetail"),
  );
  const hero = listContent?.hero;
  const sections = listContent?.sections || {};
  const albums = gallery?.albums || [];
  const videos = gallery?.videos || [];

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
                <article
                  key={photo.id}
                  className="card card--clickable card--gallery"
                  {...clickableProps(() => onOpenPhoto(album.id, idx))}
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
                </article>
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
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground bgImage={sections.list?.bgImage}>
        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <>
            <GallerySpotlight albums={albums} onOpenPhoto={onOpenPhoto} />

            <div className="toolbar">
              <button
                type="button"
                className={`tab-btn${tab === "albums" ? " is-active" : ""}`}
                onClick={() => setTab("albums")}
              >
                📷 Photo Sub Galleries ({albums.length})
              </button>
              <button
                type="button"
                className={`tab-btn${tab === "videos" ? " is-active" : ""}`}
                onClick={() => setTab("videos")}
              >
                🎥 Videos ({videos.length})
              </button>
            </div>

            {tab === "albums" ? (
              <div className="grid grid--2">
                {albums.map((alb) => (
                  <article
                    key={alb.id}
                    className="card card--clickable card--gallery"
                    {...clickableProps(() => onNavigate(`/gallery/${alb.id}`))}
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
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid grid--3">
                {videos.map((vid) => (
                  <article
                    key={vid.id}
                    className="card card--clickable card--gallery"
                    {...clickableProps(() => onOpenVideo(vid.id))}
                  >
                    <div className="card__media">
                      <span className="pill pill--crimson card__badge-tl">
                        {vid.videoUrl
                          ? `▶ ${vid.duration}`
                          : "Video coming soon"}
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
                          <span className="btn btn--sm btn--primary">
                            Play Video ▶
                          </span>
                        ) : (
                          <span className="pill">Video coming soon</span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </SectionBackground>
    </>
  );
}
