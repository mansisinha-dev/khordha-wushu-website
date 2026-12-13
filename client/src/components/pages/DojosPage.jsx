import { useState } from "react";
import { getDojos } from "../../services/dojosService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { safeUrl } from "../../utils/safeUrl";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";

const AREAS = ["all", "Bhubaneswar", "Khordha Town", "Jatni", "Balugaon"];
const DISCIPLINES = ["all", "Taolu", "Sanda"];

export default function DojosPage({ onOpenDojo, onNavigate }) {
  const { data: dojos, loading, error, retry } = useAsyncData(getDojos, []);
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
        crumb="Explore Dojos"
        title="Affiliated Training Centres & Dojos"
        subtitle="All Khurda district locations listed cleanly with coach, timings, disciplines, and direct map links."
        bgImage="/assets/athlete-emerald.webp"
        onNavigate={onNavigate}
      />

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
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
                      <span>📍 {dojo.address}</span>
                    </div>
                  </div>
                  <div className="dojo-row__actions">
                    {dojo.mapUrl && (
                      <a
                        href={safeUrl(dojo.mapUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--sm btn--outline"
                      >
                        Map
                      </a>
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
              icon="🥋"
              title="No Dojos Match That Filter"
              message='Clear your search or select "All Locations in Khurda" to see all centres.'
            />
          )}
        </div>
      </section>
    </>
  );
}
