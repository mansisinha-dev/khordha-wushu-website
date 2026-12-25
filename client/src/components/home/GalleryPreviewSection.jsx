import { getGalleryData } from "../../services/galleryService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";
import SiteImage from "../common/SiteImage";
import GallerySpotlight from "./GallerySpotlight";

export default function GalleryPreviewSection({
  onOpenPhoto,
  onOpenVideo,
  onNavigate,
}) {
  const { data: gallery, loading, error, retry } = useAsyncData(getGalleryData);
  const { data: homeContent } = usePageContent("home");
  const sec = homeContent?.sections?.gallery;
  const albums = gallery?.albums || [];
  const featuredVideo = gallery?.videos?.[0];

  return (
    <SectionBackground id="sec-gallery" alt bgImage={sec?.bgImage}>
      <SectionHead content={sec} />

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <>
          <GallerySpotlight albums={albums} onOpenPhoto={onOpenPhoto} />

          <div className="grid grid--3">
            {albums.map((album) => (
              <article key={album.id} className="card card--gallery">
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
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={() => onOpenPhoto(album.id, 0)}
                    >
                      Open Sub Gallery →
                    </button>
                  </div>
                </div>
              </article>
            ))}

            {featuredVideo && (
              <article className="card card--gallery">
                <div className="card__media">
                  <span className="pill pill--crimson card__badge-tl">
                    <Icon name="video" size={12} />{" "}
                    {featuredVideo.videoUrl
                      ? `Video · ${featuredVideo.duration}`
                      : "Video coming soon"}
                  </span>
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
                      <button
                        type="button"
                        className="btn btn--sm btn--primary"
                        onClick={() => onOpenVideo(featuredVideo.id)}
                      >
                        <Icon name="play" size={13} /> Watch Highlight
                      </button>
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
    </SectionBackground>
  );
}
