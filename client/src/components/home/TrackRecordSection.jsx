import { getStats } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";

export default function TrackRecordSection() {
  const { data: stats, loading, error, retry } = useAsyncData(getStats, []);
  const { data: homeContent } = usePageContent("home");
  const sec = homeContent?.sections?.trackRecord;

  return (
    <SectionBackground id="sec-track" bgImage={sec?.bgImage}>
      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={retry} />
      ) : (
        <div className="stats-grid">
          {stats.map((stat) => (
            <div key={stat.id} className="stat-card">
              {stat.sample && (
                <div className="mb-xs">
                  <SampleBadge show={stat.sample} />
                </div>
              )}
              <div className="stat-card__num">{stat.num}</div>
              <div className="stat-card__label">{stat.label}</div>
            </div>
          ))}
        </div>
      )}
    </SectionBackground>
  );
}
