import { getRecognitions } from "../../services/recognitionsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";

export default function RecognitionsPage({ onNavigate }) {
  const {
    data: recognitions,
    loading,
    error,
    retry,
  } = useAsyncData(getRecognitions, []);

  return (
    <>
      <PageHero
        crumb="Official Recognitions"
        title="Affiliations & Recognition Status"
        subtitle="Confirmed governing body affiliations for Khurda District Wushu Association. Official registration documents will be displayed here once provided by the association."
        bgImage="/assets/athlete-crimson.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/taolu-action.webp')" }}
      >
        <div className="container">
          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : (
            <div className="grid grid--2">
              {recognitions.map((rec) => (
                <div key={rec.id} className="panel">
                  <div
                    className="card__meta"
                    style={{ marginBottom: "0.5rem" }}
                  >
                    <span className="pill pill--green">{rec.status}</span>
                  </div>
                  <h3 style={{ marginBottom: "0.4rem" }}>{rec.body}</h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.65rem",
                    }}
                  >
                    {rec.summary}
                  </p>
                  <div
                    style={{
                      marginTop: "auto",
                      fontSize: "0.8rem",
                      color: "var(--text-muted)",
                    }}
                  >
                    Official certificate / registration document pending
                    association upload.
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
