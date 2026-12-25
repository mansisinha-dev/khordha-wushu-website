import EmptyState from "./EmptyState";
import Icon from "./Icon";
import SampleBadge from "./SampleBadge";
import SiteImage from "./SiteImage";
import { getGridClass } from "../../utils/gridClass";

export default function NewsCardsGrid({ items, onOpenNews }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={<Icon name="newspaper" size={28} />}
        title="No News Updates Available"
        message="Check back soon for Khurda District Wushu squad announcements, results, and dojo updates."
      />
    );
  }

  const horizontalClass = items.length === 1 ? " card--horizontal" : "";
  const containerClass =
    items.length > 3 ? "cards-scroll-row" : getGridClass(items.length);

  return (
    <div className={containerClass}>
      {items.map((item) => (
        <article key={item.id} className={`card card--news${horizontalClass}`}>
          <div className="card__media">
            {item.isRecent && (
              <span className="pill pill--crimson card__badge-tl">Recent</span>
            )}
            <SiteImage src={item.image} alt={item.title} />
          </div>
          <div className="card__body">
            <div className="card__meta">
              <span>
                <Icon name="calendar" size={14} /> {item.displayDate}
              </span>
              <SampleBadge show={item.sample} />
            </div>
            <h3>{item.title}</h3>
            <p className="card__desc">{item.summary}</p>
            <div className="card__foot">
              <button
                type="button"
                className="btn btn--sm btn--outline"
                onClick={() => onOpenNews(item.id)}
              >
                Read Story ↗
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
