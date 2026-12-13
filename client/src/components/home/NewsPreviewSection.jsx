import { NEWS_ITEMS } from "../../data/landingNewsEvents";
import NewsCardsGrid from "../common/NewsCardsGrid";

export default function NewsPreviewSection({ limit, onOpenNews, onNavigate }) {
  const items =
    limit === "0"
      ? []
      : limit === "1"
        ? NEWS_ITEMS.slice(0, 1)
        : limit === "2"
          ? NEWS_ITEMS.slice(0, 2)
          : NEWS_ITEMS.slice(0, 3);

  return (
    <section
      id="sec-news"
      className="section section--alt section--bg"
      style={{ backgroundImage: "url('/assets/taolu-action.webp')" }}
    >
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">District Updates</span>
          <h2>Latest News</h2>
          <p>
            Verified news and official updates from Khurda District Wushu
            Association.
          </p>
        </div>

        <NewsCardsGrid items={items} onOpenNews={onOpenNews} />

        <div className="section-foot">
          <a
            href="#/news"
            className="btn btn--primary"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/news");
            }}
          >
            View More News →
          </a>
        </div>
      </div>
    </section>
  );
}
