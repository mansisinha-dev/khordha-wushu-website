import { STATS } from "../../data/siteConfig";
import { CORE_VALUES, TESTIMONIALS, VISION_MISSION } from "../../data/aboutGovernance";
import PageHero from "../common/PageHero";

export default function AboutPage({ onNavigate }) {
  return (
    <>
      <PageHero
        crumb="About Us"
        title="About Khurda District Wushu Association"
        subtitle="Odisha's state-capital Wushu headquarters advancing Taolu and Sanda excellence across every block."
        onNavigate={onNavigate}
      />

      <section className="section section--bg" style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}>
        <div className="container">
          <div className="grid grid--2" style={{ alignItems: "center" }}>
            <div className="panel">
              <span className="eyebrow">Our Story</span>
              <h2 style={{ marginBottom: "0.65rem" }}>Leading Odisha&apos;s Wushu Movement From Khurda HQ</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "0.75rem" }}>
                Operating under the <strong>Wushu Association of Orissa (WAO)</strong>—established in <strong>1992</strong> (Reg. No. 3951–627 of 1991–92) and aligned with the <strong>Wushu Association of India (WAI)</strong>—Khurda serves as Odisha&apos;s flagship training and championship hub across Bhubaneswar city, Khordha Town, Jatni, and Balugaon.
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
                From first-time Sub-Junior learners mastering basic stances at Pumas Sports Complex to Senior athletes competing on national Sanda leitai platforms, every affiliated dojo upholds verified WAO &amp; WAI safety and technical standards.
              </p>
            </div>

            <div className="card">
              <div className="card__media">
                <img src="/assets/taolu-action.webp" alt="Khurda Wushu Training Session" />
              </div>
              <div className="card__body">
                <h3>Athletes Number Track</h3>
                <div className="grid grid--2" style={{ marginTop: "0.4rem" }}>
                  {STATS.map((s) => (
                    <div key={s.label} style={{ background: "var(--surface-soft)", padding: "0.65rem", borderRadius: "var(--r-sm)", textAlign: "center" }}>
                      <strong style={{ color: "var(--accent)", fontSize: "1.25rem" }}>{s.num}</strong>
                      <div style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--bg" style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Purpose &amp; Direction</span>
            <h2>Vision &amp; Mission</h2>
            <p>Guided by WAO&apos;s state-level sporting mandate since 1992 for Khurda District.</p>
          </div>
          <div className="grid grid--2">
            <div className="panel" style={{ borderLeft: "4px solid var(--gold-bright)" }}>
              <span className="pill pill--gold" style={{ alignSelf: "flex-start", marginBottom: "0.55rem" }}>Our Vision</span>
              <h3 style={{ marginBottom: "0.45rem" }}>Odisha&apos;s Flagship Wushu Hub</h3>
              <p style={{ fontSize: "0.94rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{VISION_MISSION.vision}</p>
            </div>
            <div className="panel" style={{ borderLeft: "4px solid var(--accent)" }}>
              <span className="pill pill--crimson" style={{ alignSelf: "flex-start", marginBottom: "0.55rem" }}>Our Mission</span>
              <h3 style={{ marginBottom: "0.45rem" }}>Athletes, Coaches &amp; Officials</h3>
              <p style={{ fontSize: "0.94rem", color: "var(--text-muted)", lineHeight: 1.6 }}>{VISION_MISSION.mission}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--alt section--bg" style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Foundation</span>
            <h2>Our Core Values</h2>
            <p>The principles guiding every coach, official, and dojo across Khurda District.</p>
          </div>
          <div className="grid grid--4">
            {CORE_VALUES.map((val, idx) => (
              <div key={val.title} className="panel" style={{ textAlign: "center" }}>
                <span className="pill pill--gold" style={{ marginBottom: "0.55rem", alignSelf: "center" }}>0{idx + 1}</span>
                <h3 style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>{val.title}</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--bg" style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Community Voices</span>
            <h2>Testimonials</h2>
            <p>What parents, national athletes, and coaches say about training under Khurda District Wushu Association.</p>
          </div>
          <div className="grid grid--3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="panel">
                <p style={{ fontSize: "0.93rem", fontStyle: "italic", marginBottom: "0.9rem" }}>&ldquo;{t.quote}&rdquo;</p>
                <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.65rem", marginTop: "auto" }}>
                  <strong style={{ fontSize: "0.9rem" }}>{t.name}</strong>
                  <div style={{ fontSize: "0.78rem", color: "var(--gold)", fontWeight: 600 }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
