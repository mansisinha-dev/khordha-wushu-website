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
        crumb="Affiliations & Recognitions"
        title="Affiliations & Recognition Status"
        subtitle="Governing body links listed from wushuodisha.com; formal district documents and confirmations are pending."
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
                  <div className="card__meta mb-sm">
                    <span className="pill pill--green">{rec.status}</span>
                  </div>
                  <h3 className="mb-xs">{rec.body}</h3>
                  <p className="text-sm text-muted mb-md">{rec.summary}</p>
                  <div className="mt-auto text-xs text-muted">
                    Supporting registration documents pending association
                    confirmation and upload.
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
