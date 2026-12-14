import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import EmptyState from "./EmptyState";
import PageHero from "./PageHero";
import SectionBackground from "./SectionBackground";

export default function NotFoundPage({ onNavigate }) {
  const { data: content } = useAsyncData(() => getPageContent("notFound"));
  const hero = content?.hero;
  const empty = content?.empty;

  return (
    <>
      <PageHero
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />
      <SectionBackground>
        <div className="text-center">
          <EmptyState
            icon="🧭"
            title={empty?.title || ""}
            message={empty?.message || ""}
          />
          <div className="mt-lg">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onNavigate("/")}
            >
              {empty?.ctaLabel || "Home"}
            </button>
          </div>
        </div>
      </SectionBackground>
    </>
  );
}
