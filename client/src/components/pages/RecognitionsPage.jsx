import { RECOGNITIONS } from "../../data/aboutGovernance";
import PageHero from "../common/PageHero";

export default function RecognitionsPage({ onOpenRecognition, onNavigate }) {
  return (
    <>
      <PageHero
        crumb="Official Recognitions"
        title="Recognitions & Affiliation Documents"
        subtitle="Official state, national, and district sports recognitions. Click any card to inspect the official certificate document."
        bgImage="/assets/athlete-crimson.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/taolu-action.webp')" }}
      >
        <div className="container">
          <div className="grid grid--2">
            {RECOGNITIONS.map((rec) => (
              <div key={rec.id} className="panel">
                <div className="card__meta" style={{ marginBottom: "0.5rem" }}>
                  <span className="pill pill--green">{rec.status}</span>
                  <span className="pill pill--gold">{rec.regNo}</span>
                </div>
                <h3 style={{ marginBottom: "0.4rem" }}>{rec.body}</h3>
                <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "0.9rem" }}>
                  {rec.summary}
                </p>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginTop: "auto" }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Valid: <strong>{rec.validTill}</strong>
                  </span>
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    onClick={() => onOpenRecognition(rec.id)}
                  >
                    📜 View Official Document
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
