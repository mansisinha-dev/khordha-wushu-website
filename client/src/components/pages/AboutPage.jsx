import { getAboutContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";

export default function AboutPage({ onNavigate }) {
  const { data: about, loading, error, retry } = useAsyncData(getAboutContent);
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
          <div className="grid grid--2" style={{ alignItems: "center" }}>
            <div className="panel">
              <span className="eyebrow">Our Story</span>
              <h2 style={{ marginBottom: "0.65rem" }}>
                Leading Odisha&apos;s Wushu Movement From Khurda HQ
              </h2>
              <p
                style={{
                  color: "var(--text-muted)",
                  fontSize: "0.95rem",
                  marginBottom: "0.75rem",
                }}
              >
                Affiliated to the{" "}
                <strong>Wushu Association of Orissa (WAO)</strong> and aligned
                with the <strong>Wushu Association of India (WAI)</strong>,
                Khurda District Wushu Association promotes structured Taolu
                &amp; Sanda training across Bhubaneswar, Khordha Town, Jatni,
                and Balugaon.
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                From Sub-Junior beginners learning foundational stances to
                senior competitors preparing for state selection, affiliated
                training units follow WAO &amp; WAI safety and technical
                standards.
              </p>
            </div>

            <div className="card">
              <div className="card__media">
                <img
                  src="/assets/taolu-action.webp"
                  alt="Khurda Wushu Training Session"
                  loading="lazy"
                />
              </div>
              <div className="card__body">
                <h3>Athletes Number Track</h3>
                {loading || error ? (
                  <AsyncState loading={loading} error={error} onRetry={retry} />
                ) : (
                  <div className="grid grid--2" style={{ marginTop: "0.4rem" }}>
                    {stats.map((s) => (
                      <div
                        key={s.id}
                        style={{
                          background: "var(--surface-soft)",
                          padding: "0.65rem",
                          borderRadius: "var(--r-sm)",
                          textAlign: "center",
                        }}
                      >
                        <SampleBadge show={s.sample} />
                        <strong
                          style={{
                            color: "var(--accent)",
                            fontSize: "1.25rem",
                            display: "block",
                            marginTop: "0.2rem",
                          }}
                        >
                          {s.num}
                        </strong>
                        <div
                          style={{
                            fontSize: "0.74rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {s.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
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
            <div
              className="panel"
              style={{ borderLeft: "4px solid var(--gold-bright)" }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  marginBottom: "0.55rem",
                  flexWrap: "wrap",
                }}
              >
                <span className="pill pill--gold">Our Vision</span>
                <SampleBadge show />
              </div>
              <h3 style={{ marginBottom: "0.45rem" }}>District Wushu Vision</h3>
              <p
                style={{
                  fontSize: "0.94rem",
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                }}
              >
                {visionMission.vision || ""}
              </p>
            </div>
            <div
              className="panel"
              style={{ borderLeft: "4px solid var(--accent)" }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  marginBottom: "0.55rem",
                  flexWrap: "wrap",
                }}
              >
                <span className="pill pill--crimson">Our Mission</span>
                <SampleBadge show />
              </div>
              <h3 style={{ marginBottom: "0.45rem" }}>
                Athletes, Coaches &amp; Officials
              </h3>
              <p
                style={{
                  fontSize: "0.94rem",
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                }}
              >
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
              The principles guiding every coach, official, and dojo across
              Khurda District.
            </p>
          </div>
          <div className="grid grid--4">
            {coreValues.map((val, idx) => (
              <div
                key={val.id}
                className="panel"
                style={{ textAlign: "center" }}
              >
                <span
                  className="pill pill--gold"
                  style={{ marginBottom: "0.55rem", alignSelf: "center" }}
                >
                  0{idx + 1}
                </span>
                <h3 style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>
                  {val.title}
                </h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  {val.desc}
                </p>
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
                <div style={{ marginBottom: "0.5rem" }}>
                  <SampleBadge show={t.sample} />
                </div>
                <p
                  style={{
                    fontSize: "0.93rem",
                    fontStyle: "italic",
                    marginBottom: "0.9rem",
                  }}
                >
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div
                  style={{
                    borderTop: "1px solid var(--border)",
                    paddingTop: "0.65rem",
                    marginTop: "auto",
                  }}
                >
                  <strong style={{ fontSize: "0.9rem" }}>{t.name}</strong>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--gold)",
                      fontWeight: 600,
                    }}
                  >
                    {t.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
