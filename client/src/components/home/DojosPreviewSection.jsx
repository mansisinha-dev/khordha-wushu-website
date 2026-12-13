import { getDojos } from "../../services/dojosService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";

export default function DojosPreviewSection({ onOpenDojo, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
  const dojosSlice = dojos.slice(0, 3);

  return (
    <section
      id="sec-dojos"
      className="section section--alt section--bg"
      style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Training Centres</span>
          <h2>Explore Affiliated Dojos in Khurda</h2>
          <p>
            District Taolu and Sanda centres across Bhubaneswar, Khordha Town,
            Jatni, and Balugaon.
          </p>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <div className="dojo-list">
            {dojosSlice.map((dojo) => (
              <div key={dojo.id} className="dojo-row">
                <img
                  src={dojo.image}
                  alt={dojo.name}
                  className="dojo-row__img"
                  loading="lazy"
                />
                <div className="dojo-row__info">
                  <div
                    style={{
                      display: "flex",
                      gap: "0.4rem",
                      flexWrap: "wrap",
                      alignItems: "center",
                    }}
                  >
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
                    <span>🥋 {dojo.coach}</span>
                    <span>🕒 {dojo.timings}</span>
                    {dojo.phone && <span>📞 {dojo.phone}</span>}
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
      </div>
    </section>
  );
}
