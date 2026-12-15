import { useState } from "react";
import { getNewsFeed } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import { getGridClass } from "../../utils/gridClass";
import AsyncState from "../common/AsyncState";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import NewsCardsGrid from "../common/NewsCardsGrid";
import PageHero from "../common/PageHero";
import SampleBadge from "../common/SampleBadge";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";
import NewsTickerBanner from "../home/NewsTickerBanner";

export default function NewsPage({
  newsLimit,
  onOpenAnnouncement,
  onOpenNews,
  onNavigate,
}) {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const { data: feed, loading, error, retry } = useAsyncData(getNewsFeed);
  const { data: content } = usePageContent("news");
  const hero = content?.hero;
  const sections = content?.sections || {};
  const allAnnouncements = feed?.announcements || [];
  const allNews = feed?.news || [];
  const query = search.trim().toLowerCase();

  const announcements = allAnnouncements.filter(
    (ann) =>
      !query ||
      `${ann.badge} ${ann.docTitle} ${ann.text} ${ann.docCode}`
        .toLowerCase()
        .includes(query),
  );

  let items = allNews.filter(
    (n) =>
      !query ||
      n.title.toLowerCase().includes(query) ||
      n.summary.toLowerCase().includes(query),
  );
  if (sortOrder === "oldest") {
    items = [...items].reverse();
  }

  if (newsLimit === "0") items = [];
  else if (newsLimit === "1") items = items.slice(0, 1);
  else if (newsLimit === "2") items = items.slice(0, 2);

  return (
    <>
      <PageHero
        id="sec-news-top"
        crumb={hero?.crumb}
        title={hero?.title}
        subtitle={hero?.subtitle}
        bgImage={hero?.bgImage}
        onNavigate={onNavigate}
      />

      <NewsTickerBanner
        onOpenAnnouncement={onOpenAnnouncement}
        onOpenNews={onOpenNews}
      />

      <SectionBackground
        id="sec-news-announcements"
        alt
        bgImage={sections.announcements?.bgImage}
      >
        <div className="toolbar mb-lg">
          <input
            type="search"
            className="input input--search-wide"
            aria-label="Search district news and announcements"
            placeholder="Search district news..."
            maxLength={80}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            type="button"
            className={`tab-btn${sortOrder === "newest" ? " is-active" : ""}`}
            onClick={() => setSortOrder("newest")}
          >
            Latest News
          </button>
          <button
            type="button"
            className={`tab-btn${sortOrder === "oldest" ? " is-active" : ""}`}
            onClick={() => setSortOrder("oldest")}
          >
            Date-Wise News
          </button>
          <a
            href="#/events"
            className="btn btn--outline btn--sm"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/events");
            }}
          >
            Go to Events Page
          </a>
          {allNews[0] && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={() => onOpenNews(allNews[0].id)}
            >
              <Icon name="megaphone" size={14} /> Latest Highlight
            </button>
          )}
        </div>

        <SectionHead content={sections.announcements} />

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : announcements.length ? (
          <div className={getGridClass(Math.min(announcements.length, 2))}>
            {announcements.map((ann) => (
              <article key={ann.id} className="panel">
                <div className="card__meta mb-sm">
                  <span className="pill pill--crimson">{ann.badge}</span>
                  <SampleBadge show={ann.sample} />
                  <span className="pill pill--gold">{ann.docCode}</span>
                </div>
                <h3 className="mb-xs">{ann.docTitle}</h3>
                <p className="text-sm text-muted mb-md">{ann.text}</p>
                <div className="card__foot">
                  <span className="text-xs text-muted">
                    <Icon name="calendar" size={13} /> {ann.displayDate}
                  </span>
                  <button
                    type="button"
                    className="btn btn--sm btn--outline"
                    onClick={() => onOpenAnnouncement(ann.id)}
                  >
                    Read Notice ↗
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Icon name="megaphone" size={28} />}
            title={sections.announcements?.emptyTitle || ""}
            message={sections.announcements?.emptyMessage || ""}
          />
        )}
      </SectionBackground>

      <SectionBackground id="sec-news-list" bgImage={sections.list?.bgImage}>
        <SectionHead content={sections.list} />

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <NewsCardsGrid items={items} onOpenNews={onOpenNews} />
        )}
      </SectionBackground>
    </>
  );
}
