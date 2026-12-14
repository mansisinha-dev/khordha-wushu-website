import { getNewsItems } from "../../services/newsService";
import { getPageContent } from "../../services/siteService";
import { useAsyncData } from "../../hooks/useAsyncData";
import AsyncState from "../common/AsyncState";
import NewsCardsGrid from "../common/NewsCardsGrid";
import SectionBackground from "../common/SectionBackground";
import SectionHead from "../common/SectionHead";

export default function NewsPreviewSection({ limit, onOpenNews, onNavigate }) {
  const { data: news, loading, error, retry } = useAsyncData(getNewsItems, []);
  const { data: homeContent } = useAsyncData(() => getPageContent("home"));
  const sec = homeContent?.sections?.news;

  const items =
    limit === "0"
      ? []
      : limit === "1"
        ? news.slice(0, 1)
        : limit === "2"
          ? news.slice(0, 2)
          : news.slice(0, 3);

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
