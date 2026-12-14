import { useState } from "react";
import { getNewsFeed } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { clickableProps } from "../../utils/a11y";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import NewsCardsGrid from "../common/NewsCardsGrid";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import NewsTickerBanner from "../home/NewsTickerBanner";

export default function NewsPage({
  newsLimit,
  onOpenAnnouncement,
  onOpenNews,
  onNavigate,
}) {
  const [search, setSearch] = useState("");
  const { data: feed, loading, error, retry } = useAsyncData(getNewsFeed);
  const announcements = feed?.announcements || [];
  const allNews = feed?.news || [];
  const query = search.trim().toLowerCase();

  let items = allNews.filter(
    (n) =>
      !query ||
      n.title.toLowerCase().includes(query) ||
      n.summary.toLowerCase().includes(query),
  );

  if (newsLimit === "0") items = [];
  else if (newsLimit === "1") items = items.slice(0, 1);
  else if (newsLimit === "2") items = items.slice(0, 2);

  return (
    <>
      <PageHero
        crumb="News & Announcements"
        title="District News & Announcements"
        subtitle="Sample notices and district news placeholders pending updates from the association."
        bgImage="/assets/taolu-action.webp"
        onNavigate={onNavigate}
      />

      <NewsTickerBanner
        onOpenAnnouncement={onOpenAnnouncement}
        onOpenNews={onOpenNews}
      />

      <section
        className="section section--alt section--bg"
        style={{ backgroundImage: "url('/assets/athlete-crimson.webp')" }}
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Segment 1 · District Notices</span>
            <h2>Announcements</h2>
            <p>
              Sample announcement cards — district notices and camp bulletins
              will appear here once published.
            </p>
          </div>

          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : announcements.length ? (
            <div className={getGridClass(Math.min(announcements.length, 2))}>
              {announcements.map((ann) => (
                <article
                  key={ann.id}
                  className="panel card--clickable"
                  {...clickableProps(() => onOpenAnnouncement(ann.id))}
                >
                  <div className="card__meta mb-sm">
                    <span className="pill pill--crimson">{ann.badge}</span>
                    <SampleBadge show={ann.sample} />
                    <span className="pill pill--gold">{ann.docCode}</span>
                  </div>
                  <h3 className="mb-xs">{ann.docTitle}</h3>
                  <p className="text-sm text-muted mb-md">{ann.text}</p>
                  <div className="card__foot">
                    <span className="text-xs text-muted">
                      📅 {ann.displayDate}
                    </span>
                    <span className="btn btn--sm btn--outline">
                      Read Notice ↗
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="📢"
              title="No Active Announcements"
              message="All current Khurda Wushu notices will appear here."
            />
          )}
        </div>
      </section>

      <section
        className="section section--bg"
        style={{ backgroundImage: "url('/assets/hero-wushu.webp')" }}
      >
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Segment 2 · Stories &amp; Results</span>
            <h2>District News</h2>
            <p>
              Recent medal wins, dojo affiliations, and championship reports
              across Khurda.
            </p>
          </div>

          <div className="toolbar">
            <input
              type="search"
              className="input input--search-wide"
              placeholder="Search district news..."
              maxLength={80}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {allNews[0] && (
              <button
                type="button"
                className="btn btn--primary btn--sm btn--leading-icon"
                onClick={() => onOpenNews(allNews[0].id)}
              >
                <span className="emoji-badge">📢</span> Latest Highlight
              </button>
            )}
          </div>

          {loading || error ? (
            <AsyncState loading={loading} error={error} onRetry={retry} />
          ) : (
            <NewsCardsGrid items={items} onOpenNews={onOpenNews} />
          )}
        </div>
      </section>
    </>
  );
}
