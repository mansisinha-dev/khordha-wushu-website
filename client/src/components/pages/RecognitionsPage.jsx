import { getRecognitions } from "../../services/recognitionsService";
import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import PageHero from "../common/PageHero";
import SectionBackground from "../common/SectionBackground";

export default function RecognitionsPage({ onNavigate }) {
  const {
    data: recognitions,
    loading,
    error,
    retry,
  } = useAsyncData(getRecognitions, []);
  const { data: content } = useAsyncData(() => getPageContent("recognitions"));
  const hero = content?.hero;
  const listSection = content?.sections?.list;

  return (
    <>
      <PageHero
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground bgImage={listSection?.bgImage}>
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
                {listSection?.supportingNote && (
                  <div className="mt-auto text-xs text-muted">
                    {listSection.supportingNote}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionBackground>
    </>
  );
}
