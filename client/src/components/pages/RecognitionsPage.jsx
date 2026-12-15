import { getRecognitions } from "../../services/recognitionsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";

export default function RecognitionsPage({ onOpenCertificate, onNavigate }) {
  const {
    data: recognitions,
    loading,
    error,
    retry,
  } = useAsyncData(getRecognitions, []);
  const { data: content } = usePageContent("recognitions");
  const hero = content?.hero;
  const listSection = content?.sections?.list;

  return (
    <>
      <PageHero
        id="sec-recognitions-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground
        id="sec-recognitions-list"
        bgImage={listSection?.bgImage}
      >
        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <div className="grid grid--2">
            {recognitions.map((rec) => (
              <div key={rec.id} className="panel">
                <div className="card__meta mb-sm">
                  <span className="pill pill--green">{rec.status}</span>
                  <SampleBadge show={rec.sample} />
                </div>
                <h3 className="mb-xs">{rec.body}</h3>
                <p className="text-sm text-muted mb-md">{rec.summary}</p>
                {listSection?.supportingNote && (
                  <p className="text-xs text-muted mb-md">
                    {listSection.supportingNote}
                  </p>
                )}
                {rec.certificatePlaceholder && onOpenCertificate && (
                  <div className="mt-auto">
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={() => onOpenCertificate(rec.id)}
                    >
                      <Icon name="fileText" size={14} />{" "}
                      {rec.sample
                        ? "Preview Sample Certificate"
                        : "View Certificate"}
                    </button>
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
