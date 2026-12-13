import { useState } from "react";
import { getNewsFeed } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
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
        subtitle="Official notices, circulars, and tournament news from Khurda Wushu HQ."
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
            <span className="eyebrow">Segment 1 · Official Notices</span>
            <h2>Announcements</h2>
            <p>
              Time-sensitive championship notices, squad call-ups, and
              association directives.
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
                  onClick={() => onOpenAnnouncement(ann.id)}
                >
                  <div
                    className="card__meta"
                    style={{ marginBottom: "0.5rem" }}
                  >
                    <span className="pill pill--crimson">{ann.badge}</span>
                    <SampleBadge show={ann.sample} />
                    <span className="pill pill--gold">{ann.docCode}</span>
                  </div>
                  <h3 style={{ marginBottom: "0.4rem" }}>{ann.docTitle}</h3>
                  <p
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-muted)",
                      marginBottom: "0.85rem",
                    }}
                  >
                    {ann.text}
                  </p>
                  <div className="card__foot">
                    <span
                      style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}
                    >
                      📅 {ann.date}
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
              className="input"
              placeholder="Search district news..."
              maxLength={80}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ minWidth: "260px" }}
            />
            {allNews[0] && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                style={{ paddingLeft: "0.4rem" }}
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
