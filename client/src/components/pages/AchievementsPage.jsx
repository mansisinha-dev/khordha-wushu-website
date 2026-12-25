import { useState } from "react";
import { getAchievements } from "../../services/achievementsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";

const AGE_GROUPS = ["Junior", "Sub-Junior", "Senior"];
const CATEGORIES = ["all", "Individual", "Team"];

function MedalBadge({ medal }) {
  const low = medal.toLowerCase();
  const mod = low.includes("gold")
    ? "gold"
    : low.includes("silver")
      ? "silver"
      : "bronze";
  return <span className={`medal-badge medal-badge--${mod}`}>{medal}</span>;
}

export default function AchievementsPage({
  hideIntl,
  onOpenAchievement,
  onNavigate,
}) {
  const {
    data: achievements,
    loading,
    error,
    retry,
  } = useAsyncData(getAchievements, []);
  const [tournament, setTournament] = useState("all");
  const [category, setCategory] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [ageFilter, setAgeFilter] = useState("all");
  const [discipline, setDiscipline] = useState("all");
  const [search, setSearch] = useState("");

  const tournaments = Array.from(
    new Set(achievements.map((a) => a.tournament)),
  );
  const q = search.trim().toLowerCase();

  const matchesBase = (a, skipLevel = false) => {
    if (hideIntl && a.level === "International") return false;
    if (tournament !== "all" && a.tournament !== tournament) return false;
    if (category !== "all" && a.category !== category) return false;
    if (!skipLevel && levelFilter !== "all" && a.level !== levelFilter)
      return false;
    if (ageFilter !== "all" && a.ageGroup !== ageFilter) return false;
    if (discipline !== "all" && !a.disciplineType.includes(discipline))
      return false;
    if (
      q &&
      !`${a.athlete} ${a.tournament} ${a.eventClass} ${a.disciplineType}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  };

  const activeLevels = ["International", "National", "State"].filter((lvl) =>
    achievements.some((a) => matchesBase(a, true) && a.level === lvl),
  );
  const rows = achievements.filter((a) => matchesBase(a, false));

  const levelSummaries = ["International", "National", "State"]
    .map((lvl) => {
      const matched = rows.filter((r) => r.level === lvl);
      return {
        lvl,
        count: matched.length,
        hasSample: matched.some((r) => r.sample),
      };
    })
    .filter((x) => x.count > 0);

  const { data: content } = usePageContent("achievements");
  const hero = content?.hero;
  const listSection = content?.sections?.list;

  return (
    <>
      <PageHero
        id="sec-achievements-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <SectionBackground
        id="sec-achievements-filters"
        bgImage={listSection?.bgImage}
      >
        <div className="panel mb-lg">
          <div className="filter-eyebrow">{listSection?.eyebrow || ""}</div>
          <div className="flex-col">
            <div className="flex-row">
              <button
                type="button"
                className={`tab-btn${levelFilter === "all" ? " is-active" : ""}`}
                onClick={() => setLevelFilter("all")}
              >
                ALL
              </button>
              {activeLevels.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`tab-btn${levelFilter === lvl ? " is-active" : ""}`}
                  onClick={() => setLevelFilter(lvl)}
                >
                  {lvl.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex-row">
              <button
                type="button"
                className={`tab-btn${ageFilter === "all" ? " is-active" : ""}`}
                onClick={() => {
                  setAgeFilter("all");
                  setLevelFilter("all");
                }}
              >
                ALL
              </button>
              {AGE_GROUPS.map((ag) => (
                <button
                  key={ag}
                  type="button"
                  className={`tab-btn${ageFilter === ag ? " is-active" : ""}`}
                  onClick={() => {
                    setAgeFilter(ag);
                    setLevelFilter("all");
                  }}
                >
                  {ag.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="flex-row filter-divider">
              <select
                className="select"
                aria-label="Select Tournament"
                value={tournament}
                onChange={(e) => {
                  setTournament(e.target.value);
                  setLevelFilter("all");
                }}
              >
                <option value="all">All Tournaments</option>
                {tournaments.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                className="select"
                aria-label="Select Discipline"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
              >
                <option value="all">Taolu &amp; Sanda</option>
                <option value="Taolu">Taolu</option>
                <option value="Sanda">Sanda</option>
              </select>
              <input
                type="search"
                className="input"
                placeholder="Search athlete or event..."
                maxLength={80}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`tab-btn${category === cat ? " is-active" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === "all" ? "Individual & Team" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <>
            {levelSummaries.length > 0 && (
              <div className={`${getGridClass(levelSummaries.length)} mb-xl`}>
                {levelSummaries.map((item) => (
                  <div
                    key={item.lvl}
                    className="stat-card stat-card--highlighted"
                  >
                    <div className="flex-center mb-xs">
                      <span className="pill pill--gold">{item.lvl} Level</span>
                      <SampleBadge show={item.hasSample} />
                    </div>
                    <div className="stat-card__num">
                      {item.hasSample ? "—" : item.count}
                    </div>
                    <div className="stat-card__label">
                      {item.hasSample
                        ? "Sample Records Pending"
                        : "Athletes & Team Medals"}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {rows.length ? (
              <div id="sec-achievements-table" className="medal-table-wrap">
                <table className="medal-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Tournament Name</th>
                      <th>Athlete / Squad</th>
                      <th>Event / Weight Class</th>
                      <th>Discipline</th>
                      <th>Result</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((a) => (
                      <tr key={a.id}>
                        <td className="fw-bold text-muted">{a.year}</td>
                        <td className="fw-bold">{a.tournament}</td>
                        <td>
                          <div className="fw-bold">{a.athlete}</div>
                          <div className="text-xs text-muted">
                            {a.level} · {a.ageGroup} · {a.category}
                          </div>
                        </td>
                        <td>{a.eventClass}</td>
                        <td>
                          <span
                            className={`pill ${a.disciplineType.includes("Sanda") ? "pill--crimson" : "pill--gold"}`}
                          >
                            {a.disciplineType}
                          </span>
                        </td>
                        <td>
                          <MedalBadge medal={a.medal} />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => onOpenAchievement?.(a.id)}
                          >
                            View →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<Icon name="award" size={28} />}
                title="No Achievements Found"
                message="No records match this level, age group, discipline, or search filter."
              />
            )}
          </>
        )}
      </SectionBackground>
    </>
  );
}
