import { SITE_SETTINGS } from "../../data/siteConfig";

export default function HeroSection({ onNavigate }) {
  return (
    <section
      id="sec-home"
      className="home-hero"
      style={{ backgroundImage: `url('${SITE_SETTINGS.heroImage}')` }}
    >
      <div className="container home-hero__box fade-in">
        <div className="home-hero__pill">
          ★ {SITE_SETTINGS.districtName} · {SITE_SETTINGS.hqBadge}
        </div>
        <h1>{SITE_SETTINGS.tagline}</h1>
        <p className="home-hero__desc">{SITE_SETTINGS.heroSummary}</p>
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
            className="btn btn--ghost-light"
            style={{ borderColor: "rgba(212,175,55,0.65)" }}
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
      </div>
    </section>
  );
}
