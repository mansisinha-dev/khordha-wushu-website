import { getAboutContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SiteImage from "../common/SiteImage";

export default function AboutPage({ onNavigate }) {
  const { data: about, loading, error, retry } = useAsyncData(getAboutContent);
  const story = about?.story || {};
  const stats = about?.stats || [];
  const visionMission = about?.visionMission || {};
  const coreValues = about?.coreValues || [];
  const testimonials = about?.testimonials || [];

  return (
    <>
      <PageHero
        crumb="About Us"
        title="About Khurda District Wushu Association"
        subtitle="Odisha's state-capital Wushu headquarters advancing Taolu and Sanda excellence across every block."
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}
      >
        <div className="container">
          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : (
            <div className="grid grid--2 items-center-grid">
              <div className="panel">
                <span className="eyebrow">{story.eyebrow || "Our Story"}</span>
                <h2 className="mb-md">{story.heading || ""}</h2>
                {(story.paragraphs || []).map((para, idx) => (
                  <p
                    key={para.id}
                    className={`text-md text-muted ${idx === 0 ? "mb-md" : ""}`}
                  >
                    {para.text}
                  </p>
                ))}
              </div>

              <div className="card">
                <div className="card__media">
                  <SiteImage
                    src={story.image || "/assets/taolu-action.webp"}
                    alt={story.imageAlt || "Khurda Wushu Training Session"}
                  />
                </div>
                <div className="card__body">
                  <h3>{story.statsTitle || "Athletes Number Track"}</h3>
                  <div className="grid grid--2 mt-sm">
                    {stats.map((s) => (
                      <div key={s.id} className="about-stat-box">
                        <SampleBadge show={s.sample} />
                        <strong className="about-stat-box__num">{s.num}</strong>
                        <div className="about-stat-box__label">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Purpose &amp; Direction</span>
            <h2>Vision &amp; Mission</h2>
            <p>
              Affiliated with WAO &amp; WAI for Wushu development across Khurda
              District.
            </p>
          </div>
          <div className="grid grid--2">
            <div className="panel vision-panel">
              <div className="flex-row mb-sm">
                <span className="pill pill--gold">Our Vision</span>
                <SampleBadge show />
              </div>
              <h3 className="mb-xs">District Wushu Vision</h3>
              <p className="text-md text-muted lh-relaxed">
                {visionMission.vision || ""}
              </p>
            </div>
            <div className="panel mission-panel">
              <div className="flex-row mb-sm">
                <span className="pill pill--crimson">Our Mission</span>
                <SampleBadge show />
              </div>
              <h3 className="mb-xs">Athletes, Coaches &amp; Officials</h3>
              <p className="text-md text-muted lh-relaxed">
                {visionMission.mission || ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="section section--alt section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Foundation</span>
            <h2>Our Core Values</h2>
            <p>
              Core Wushu training principles guiding coaches and learners across
              Khurda District.
            </p>
          </div>
          <div className="grid grid--4">
            {coreValues.map((val, idx) => (
              <div key={val.id} className="panel text-center">
                <span className="pill pill--gold mb-sm align-self-center">
                  0{idx + 1}
                </span>
                <h3 className="mb-xs text-md">{val.title}</h3>
                <p className="text-sm text-muted">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Community Voices</span>
            <h2>Testimonials</h2>
            <p>
              What parents, national athletes, and coaches say about training
              under Khurda District Wushu Association.
            </p>
          </div>
          <div className="grid grid--3">
            {testimonials.map((t) => (
              <div key={t.id} className="panel">
                <div className="mb-sm">
                  <SampleBadge show={t.sample} />
                </div>
                <p className="testimonial-quote">&ldquo;{t.quote}&rdquo;</p>
                <div className="testimonial-footer">
                  <strong className="text-sm">{t.name}</strong>
                  <div className="testimonial-role">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
