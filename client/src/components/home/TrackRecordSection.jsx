import { getStats } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import SampleBadge from "../common/SampleBadge";

export default function TrackRecordSection() {
  const { data: stats, loading, error, retry } = useAsyncData(getStats, []);

  return (
    <section
      id="sec-track"
      className="section section--bg"
      style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}
    >
      <div className="container">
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
      </div>
    </section>
  );
}
