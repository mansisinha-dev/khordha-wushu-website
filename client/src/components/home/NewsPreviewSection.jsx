import { getNewsItems } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import NewsCardsGrid from "../common/NewsCardsGrid";

export default function NewsPreviewSection({ limit, onOpenNews, onNavigate }) {
  const { data: news, loading, error, retry } = useAsyncData(getNewsItems, []);

  const items =
    limit === "0"
      ? []
      : limit === "1"
        ? news.slice(0, 1)
        : limit === "2"
          ? news.slice(0, 2)
          : news.slice(0, 3);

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
            Sample news updates — district stories and association notices will
            appear here once confirmed.
          </p>
        </div>

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={retry} />
        ) : (
          <NewsCardsGrid items={items} onOpenNews={onOpenNews} />
        )}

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
