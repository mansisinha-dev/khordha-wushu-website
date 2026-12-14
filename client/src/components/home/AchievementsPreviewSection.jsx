import { getAchievements } from "../../services/achievementsService";
import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";

export default function AchievementsPreviewSection({ hideIntl, onNavigate }) {
  const {
    data: achievements,
    loading,
    error,
    retry,
  } = useAsyncData(getAchievements, []);
  const { data: homeContent } = useAsyncData(() => getPageContent("home"));
  const sec = homeContent?.sections?.achievements;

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
    <SectionBackground id="sec-achievements" bgImage={sec?.bgImage}>
      <SectionHead content={sec} />

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        levels.length > 0 && (
          <div className={`${getGridClass(levels.length)} mb-xl`}>
            {levels.map((item) => (
              <div
                key={item.level}
                className="stat-card stat-card--highlighted"
              >
                <div className="flex-center mb-xs">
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
    </SectionBackground>
  );
}
