import { ACHIEVEMENTS } from "../../data/landingShowcase";

function getGridClass(count) {
  if (count === 1) return "grid grid--1";
  if (count === 2 || count === 4) return "grid grid--2";
  return "grid grid--3";
}

export default function AchievementsPreviewSection({ hideIntl, onNavigate }) {
  const rows = hideIntl
    ? ACHIEVEMENTS.filter((a) => a.level !== "International")
    : ACHIEVEMENTS;

  const levels = ["International", "National", "State"]
    .map((level) => ({
      level,
      count: rows.filter((r) => r.level === level).length,
    }))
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
            State, National, and International medals won by Khurda athletes
            and squads.
          </p>
        </div>

        {levels.length > 0 && (
          <div className={getGridClass(levels.length)} style={{ marginBottom: "1.4rem" }}>
            {levels.map((item) => (
              <div
                key={item.level}
                className="stat-card"
                style={{ borderColor: "var(--gold-bright)" }}
              >
                <span className="pill pill--gold" style={{ marginBottom: "0.4rem" }}>
                  {item.level} Level
                </span>
                <div className="stat-card__num">{item.count}</div>
                <div className="stat-card__label">Athletes &amp; Team Medals</div>
              </div>
            ))}
          </div>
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
