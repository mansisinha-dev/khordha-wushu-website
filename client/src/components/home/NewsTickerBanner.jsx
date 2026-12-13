import { getNewsFeed } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";

export default function NewsTickerBanner({ onOpenAnnouncement, onOpenNews }) {
  const { data: feed, loading, error, retry } = useAsyncData(getNewsFeed);
  const announcements = feed?.announcements || [];
  const news = feed?.news || [];

  if (loading || error) {
    return (
      <section className="announce-bar" aria-label="District Updates Status">
        <div className="container">
          <AsyncState loading={loading} error={error} onRetry={retry} />
        </div>
      </section>
    );
  }

  const tickerItems = [
    ...announcements.map((a) => ({
      key: `ann-${a.id}`,
      kind: "ann",
      id: a.id,
      tag: a.badge,
      text: a.text,
    })),
    ...news
      .filter((n) => n.isRecent)
      .map((n) => ({
        key: `news-${n.id}`,
        kind: "news",
        id: n.id,
        tag: "Latest News",
        text: `${n.title} (${n.date})`,
      })),
  ];

  const primaryAnn = announcements[0];
  const latestNews = news[0];

  const renderTickerButton = (item, copyKey) => (
    <button
      key={`${copyKey}-${item.key}`}
      type="button"
      className="ticker-item"
      onClick={() =>
        item.kind === "ann" ? onOpenAnnouncement(item.id) : onOpenNews(item.id)
      }
    >
      <span className="pill pill--gold" style={{ padding: "0.12rem 0.5rem" }}>
        {item.tag}
      </span>
      <span>{item.text}</span>
    </button>
  );

  return (
    <>
      <div
        className="news-ticker"
        aria-label="Revolving Latest News and Notices"
      >
        <div className="container news-ticker__wrap">
          <span className="news-ticker__badge">
            <span style={{ color: "#ef4444" }}>●</span> Live Updates
          </span>
          <div className="news-ticker__viewport">
            <div className="news-ticker__track">
              {tickerItems.map((it) => renderTickerButton(it, "a"))}
              {tickerItems.map((it) => renderTickerButton(it, "b"))}
            </div>
          </div>
        </div>
      </div>

      {primaryAnn && (
        <section className="announce-bar" aria-label="Urgent District Notice">
          <div className="container announce-bar__inner">
            <div className="announce-bar__left">
              <span className="announce-tag">
                <span className="emoji-badge">📢</span> {primaryAnn.badge}
              </span>
              <span>{primaryAnn.text}</span>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className="btn btn--sm btn--primary"
                onClick={() => onOpenAnnouncement(primaryAnn.id)}
              >
                Read Notice
              </button>
              {latestNews && (
                <button
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={() => onOpenNews(latestNews.id)}
                >
                  Latest News
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
