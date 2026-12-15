import { useState } from "react";
import { getDojos } from "../../services/dojosService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { safeUrl } from "../../utils/safeUrl";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SiteImage from "../common/SiteImage";

const AREAS = ["all", "Bhubaneswar", "Khordha Town", "Jatni", "Balugaon"];
const DISCIPLINES = ["all", "Taolu", "Sanda"];

export default function DojosPage({ onOpenDojo, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
  const { data: content } = usePageContent("dojos");
  const hero = content?.hero;
  const listSection = content?.sections?.list;
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("all");
  const [discipline, setDiscipline] = useState("all");

  const q = search.trim().toLowerCase();
  const filtered = dojos.filter((d) => {
    if (area !== "all" && !d.area.toLowerCase().includes(area.toLowerCase()))
      return false;
    if (discipline !== "all" && !d.disciplines.includes(discipline))
      return false;
    if (q && !`${d.name} ${d.area} ${d.coach}`.toLowerCase().includes(q))
      return false;
    return true;
  });

  return (
    <>
      <PageHero
        id="sec-dojos-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground id="sec-dojos-list" bgImage={listSection?.bgImage}>
        <div className="toolbar">
          <input
            type="search"
            className="input"
            placeholder="Search dojo, area, or coach..."
            maxLength={80}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="select"
            aria-label="Filter by Area"
            value={area}
            onChange={(e) => setArea(e.target.value)}
          >
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a === "all" ? "All Locations in Khurda" : a}
              </option>
            ))}
          </select>
          {DISCIPLINES.map((dis) => (
            <button
              key={dis}
              type="button"
              className={`tab-btn${discipline === dis ? " is-active" : ""}`}
              onClick={() => setDiscipline(dis)}
            >
              {dis === "all" ? "All Disciplines" : dis}
            </button>
          ))}
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : filtered.length ? (
          <div className="dojo-list">
            {filtered.map((dojo) => (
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
                    <span>
                      <Icon name="mapPin" size={14} /> {dojo.address}
                    </span>
                  </div>
                </div>
                <div className="dojo-row__actions">
                  {dojo.mapUrl ? (
                    <a
                      href={safeUrl(dojo.mapUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--sm btn--outline"
                    >
                      Map
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      disabled
                      title="Google Maps link pending association confirmation"
                    >
                      Map (Pending)
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn--sm btn--primary"
                    onClick={() => onOpenDojo(dojo.id)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Icon name="mapPin" size={28} />}
            title="No Dojos Match That Filter"
            message='Clear your search or select "All Locations in Khurda" to see all centres.'
          />
        )}
      </SectionBackground>
    </>
  );
}
