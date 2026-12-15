import { ANNOUNCEMENTS, NEWS_ITEMS } from "../data/landingNewsEvents.js";
import { formatIsoDate } from "../utils/dates.js";
import { getPublicCmsSlice } from "./publicCmsCache.js";
import { cachedService, prepareList } from "./serviceUtils.js";

function byNewestDate(a, b) {
  return (b.publishedOn || "").localeCompare(a.publishedOn || "");
}

function enrichDatedItem(item) {
  return {
    ...item,
    displayDate: formatIsoDate(item.publishedOn),
  };
}

export async function getAnnouncements() {
  return cachedService("announcements", async () => {
    const live = await getPublicCmsSlice("announcements");
    const source = Array.isArray(live) ? live : ANNOUNCEMENTS;
    return prepareList(source).sort(byNewestDate).map(enrichDatedItem);
  });
}

export async function getNewsItems() {
  return cachedService("newsItems", async () => {
    const live = await getPublicCmsSlice("news");
    const source = Array.isArray(live) ? live : NEWS_ITEMS;
    return prepareList(source).sort(byNewestDate).map(enrichDatedItem);
  });
}

export async function getNewsFeed() {
  const [announcements, news] = await Promise.all([
    getAnnouncements(),
    getNewsItems(),
  ]);
  return { announcements, news };
}
