import { ANNOUNCEMENTS, NEWS_ITEMS } from "../data/landingNewsEvents.js";
import { formatIsoDate } from "../utils/dates.js";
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
  return cachedService("announcements", () =>
    prepareList(ANNOUNCEMENTS).sort(byNewestDate).map(enrichDatedItem),
  );
}

export async function getNewsItems() {
  return cachedService("newsItems", () =>
    prepareList(NEWS_ITEMS).sort(byNewestDate).map(enrichDatedItem),
  );
}

export async function getNewsFeed() {
  const [announcements, news] = await Promise.all([
    getAnnouncements(),
    getNewsItems(),
  ]);
  return { announcements, news };
}
