import { getNewsItems } from "../../services/newsService";
import { useAsyncData } from "../../hooks/useAsyncData";
import { usePageContent } from "../../hooks/usePageContent";
import AsyncState from "../common/AsyncState";
import NewsCardsGrid from "../common/NewsCardsGrid";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";

function sliceByCardLimit(news, limit) {
  if (limit === "all") return news;
  const parsed = Number.parseInt(limit, 10);
  if (!Number.isNaN(parsed) && parsed >= 0) {
    return news.slice(0, parsed);
  }
  return news.slice(0, 3);
}

export default function NewsPreviewSection({ limit, onOpenNews, onNavigate }) {
  const { data: news, loading, error, retry } = useAsyncData(getNewsItems, []);
  const { data: homeContent } = usePageContent("home");
  const sec = homeContent?.sections?.news;
  const items = sliceByCardLimit(news, limit);

  return (
    <SectionBackground id="sec-news" alt bgImage={sec?.bgImage}>
      <SectionHead content={sec} />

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
    </SectionBackground>
  );
}
