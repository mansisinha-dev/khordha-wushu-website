import { STATS } from "../../data/siteConfig";

export default function TrackRecordSection() {
  return (
    <section
      id="sec-track"
      className="section section--bg"
      style={{ backgroundImage: "url('/assets/athlete-emerald.webp')" }}
    >
      <div className="container">
        <div className="stats-grid">
          {STATS.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-card__num">{stat.num}</div>
              <div className="stat-card__label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
