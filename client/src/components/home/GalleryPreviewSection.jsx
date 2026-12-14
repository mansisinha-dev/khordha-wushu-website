import { getGalleryData } from "../../services/galleryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { clickableProps } from "../../utils/a11y";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";
import SiteImage from "../common/SiteImage";
import GallerySpotlight from "./GallerySpotlight";

export default function GalleryPreviewSection({
  onOpenPhoto,
  onOpenVideo,
  onNavigate,
}) {
  const { data: gallery, loading, error, retry } = useAsyncData(getGalleryData);
  const albums = gallery?.albums || [];
  const featuredVideo = gallery?.videos?.[0];

  return (
    <section
      id="sec-gallery"
      className="section section--alt section--bg"
      style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Visual Archive</span>
          <h2>Championship Gallery &amp; Videos</h2>
          <p>
            Sample gallery preview — tournament photos and highlight videos will
            appear here once provided.
          </p>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <>
            <GallerySpotlight albums={albums} onOpenPhoto={onOpenPhoto} />

            <div className="grid grid--3">
              {albums.map((album) => (
                <article
                  key={album.id}
                  className="card card--clickable card--gallery"
                  {...clickableProps(() => onOpenPhoto(album.id, 0))}
                >
                  <div className="card__media">
                    <span className="pill pill--gold card__badge-tl">
                      {album.count} Photos
                    </span>
                    <SiteImage src={album.cover} alt={album.title} />
                  </div>
                  <div className="card__body">
                    <SampleBadge show={album.sample} />
                    <h3>{album.title}</h3>
                    <p className="card__desc">{album.subtitle}</p>
                    <div className="card__foot">
                      <span className="btn btn--sm btn--outline">
                        Open Sub Gallery →
                      </span>
                    </div>
                  </div>
                </article>
              ))}

              {featuredVideo && (
                <article
                  className="card card--clickable card--gallery"
                  {...clickableProps(() => onOpenVideo(featuredVideo.id))}
                >
                  <div className="card__media">
                    <span className="pill pill--crimson card__badge-tl">
                      {featuredVideo.videoUrl
                        ? `▶ Video · ${featuredVideo.duration}`
                        : "Video coming soon"}
                    </span>
                    {featuredVideo.videoUrl && (
                      <div className="gallery-play-center">
                        <span>▶</span>
                      </div>
                    )}
                    <SiteImage
                      src={featuredVideo.thumb}
                      alt={featuredVideo.title}
                    />
                  </div>
                  <div className="card__body">
                    <SampleBadge show={featuredVideo.sample} />
                    <h3>{featuredVideo.title}</h3>
                    <p className="card__desc">{featuredVideo.description}</p>
                    <div className="card__foot">
                      {featuredVideo.videoUrl ? (
                        <span className="btn btn--sm btn--primary">
                          Watch Highlight ▶
                        </span>
                      ) : (
                        <span className="pill">Video coming soon</span>
                      )}
                    </div>
                  </div>
                </article>
              )}
            </div>
          </>
        )}

        <div className="section-foot">
          <a
            href="#/gallery"
            className="btn btn--primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/gallery");
            }}
          >
            View More Gallery &amp; Videos →
          </a>
        </div>
      </div>
    </section>
  );
}
