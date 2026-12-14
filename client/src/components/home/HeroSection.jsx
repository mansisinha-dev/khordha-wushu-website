import { getSiteSettings } from "../../services/siteService";
import { getImageUrl } from "../../services/mediaService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";

export default function HeroSection({ onNavigate }) {
  const {
    data: settings,
    loading,
    error,
    retry,
  } = useAsyncData(getSiteSettings);

  return (
    <section
      id="sec-home"
      className="home-hero"
      style={
        settings?.heroImage
          ? { backgroundImage: `url('${getImageUrl(settings.heroImage)}')` }
          : undefined
      }
    >
      <div className="container home-hero__box fade-in">
        {loading || error || !settings ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <>
            <div className="home-hero__pill">
              ★ {settings.districtName} · {settings.hqBadge}
            </div>
            <h1>{settings.tagline}</h1>
            <p className="home-hero__desc">{settings.heroSummary}</p>
            <div className="home-hero__cta">
              <a
                href="#/news"
                className="btn btn--primary"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("/news");
                }}
              >
                Explore News
              </a>
              <a
                href="#/events"
                className="btn btn--ghost-light btn--gold-outline"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("/events");
                }}
              >
                Explore Events
              </a>
              <a
                href="#/dojos"
                className="btn btn--ghost-light"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("/dojos");
                }}
              >
                Explore Dojos
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
