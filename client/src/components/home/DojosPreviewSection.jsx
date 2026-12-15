import { getDojos } from "../../services/dojosService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";
import SiteImage from "../common/SiteImage";

export default function DojosPreviewSection({ onOpenDojo, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
  const { data: homeContent } = usePageContent("home");
  const sec = homeContent?.sections?.dojos;
  const dojosSlice = dojos.slice(0, 3);

  return (
    <SectionBackground id="sec-dojos" alt bgImage={sec?.bgImage}>
      <SectionHead content={sec} />

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="dojo-list">
          {dojosSlice.map((dojo) => (
            <div key={dojo.id} className="dojo-row">
              <SiteImage
                src={dojo.image}
                alt={dojo.name}
                className="dojo-row__img"
              />
              <div className="dojo-row__info">
                <div className="flex-row">
                  <span className="pill pill--gold">{dojo.area}</span>
                  {dojo.disciplines.map((disc) => (
                    <span key={disc} className="pill pill--crimson">
                      {disc}
                    </span>
                  ))}
                  <SampleBadge show={dojo.sample} />
                </div>
                <h3>{dojo.name}</h3>
                <div className="dojo-row__meta">
                  <span>
                    <Icon name="user" size={14} /> {dojo.coach}
                  </span>
                  <span>
                    <Icon name="clock" size={14} /> {dojo.timings}
                  </span>
                  {dojo.phone && (
                    <span>
                      <Icon name="phone" size={14} /> {dojo.phone}
                    </span>
                  )}
                </div>
              </div>
              <div className="dojo-row__actions">
                <button
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={() => onOpenDojo(dojo.id)}
                >
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="section-foot">
        <a
          href="#/dojos"
          className="btn btn--primary"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("/dojos");
          }}
        >
          View All {dojos.length} Locations →
        </a>
      </div>
    </SectionBackground>
  );
}
