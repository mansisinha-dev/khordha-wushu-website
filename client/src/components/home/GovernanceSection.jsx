import { getGovernanceCards } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import SectionBackground from "../common/SectionBackground";

export default function GovernanceSection({ onNavigate }) {
  const {
    data: cards,
    loading,
    error,
    retry,
  } = useAsyncData(getGovernanceCards, []);
  const { data: homeContent } = usePageContent("home");
  const sec = homeContent?.sections?.governance;

  return (
    <SectionBackground id="sec-governance" bgImage={sec?.bgImage}>
      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="grid grid--3">
          {cards.map((card) => (
            <div key={card.id} className="panel text-center">
              <span className="eyebrow">{card.eyebrow}</span>
              <h3>{card.title}</h3>
              <p className="text-sm text-muted mt-sm mb-lg">
                {card.description}
              </p>
              <a
                href={`#${card.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(card.route);
                }}
                className={`btn btn--sm ${
                  card.primary ? "btn--primary" : "btn--outline"
                }`}
              >
                {card.ctaLabel}
              </a>
            </div>
          ))}
        </div>
      )}
    </SectionBackground>
  );
}
