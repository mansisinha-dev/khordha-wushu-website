import EmptyState from "./EmptyState";
import SampleBadge from "./SampleBadge";
import SiteImage from "./SiteImage";
import { clickableProps } from "../../utils/a11y";
import { getGridClass } from "../../utils/gridClass";

export default function NewsCardsGrid({ items, onOpenNews }) {
  if (!items.length) {
    return (
      <EmptyState
        icon="📰"
        title="No News Updates Available"
        message="Check back soon for Khurda District Wushu squad announcements, results, and dojo updates."
      />
    );
  }

  const horizontalClass = items.length === 1 ? " card--horizontal" : "";

  return (
    <div className={getGridClass(items.length)}>
      {items.map((item) => (
        <article
          key={item.id}
          className={`card card--clickable card--news${horizontalClass}`}
          {...clickableProps(() => onOpenNews(item.id))}
        >
          <div className="card__media">
            {item.isRecent && (
              <span className="pill pill--crimson card__badge-tl">Recent</span>
            )}
            <SiteImage src={item.image} alt={item.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span>📅 {item.displayDate}</span>
              <SampleBadge show={item.sample} />
            </div>
            <h3>{item.title}</h3>
            <p className="card__desc">{item.summary}</p>
            <div className="card__foot">
              <span className="news-link">Read Story ↗</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
