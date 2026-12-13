import { getAchievements } from "../../services/achievementsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";

export default function AchievementsPreviewSection({ hideIntl, onNavigate }) {
  const {
    data: achievements,
    loading,
    error,
    retry,
  } = useAsyncData(getAchievements, []);

  const rows = hideIntl
    ? achievements.filter((a) => a.level !== "International")
    : achievements;

  const levels = ["International", "National", "State"]
    .map((level) => {
      const matched = rows.filter((r) => r.level === level);
      return {
        level,
        count: matched.length,
        hasSample: matched.some((r) => r.sample),
      };
    })
    .filter((entry) => entry.count > 0);

  return (
    <section
      id="sec-achievements"
      className="section section--bg"
      style={{ backgroundImage: "url('/assets/taolu-action.webp')" }}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Podium Track Record</span>
          <h2>District Achievements</h2>
          <p>
            State, National, and International achievement slots for Khurda
            athletes and squads.
          </p>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          levels.length > 0 && (
            <div
              className={getGridClass(levels.length)}
              style={{ marginBottom: "1.4rem" }}
            >
              {levels.map((item) => (
                <div
                  key={item.level}
                  className="stat-card"
                  style={{ borderColor: "var(--gold-bright)" }}
                >
                  <div
                    style={{
                      display: "flex",
                      gap: "0.35rem",
                      justifyContent: "center",
                      flexWrap: "wrap",
                      marginBottom: "0.4rem",
                    }}
                  >
                    <span className="pill pill--gold">{item.level} Level</span>
                    <SampleBadge show={item.hasSample} />
                  </div>
                  <div className="stat-card__num">
                    {item.hasSample ? "—" : item.count}
                  </div>
                  <div className="stat-card__label">
                    {item.hasSample
                      ? "Sample Records Pending Confirmation"
                      : "Athletes & Team Medals"}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        <div className="section-foot">
          <a
            href="#/achievements"
            className="btn btn--primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/achievements");
            }}
          >
            Explore All Achievements &amp; Tournaments →
          </a>
        </div>
      </div>
    </section>
  );
}
