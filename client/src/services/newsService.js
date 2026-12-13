import { ANNOUNCEMENTS, NEWS_ITEMS } from "../data/landingNewsEvents";
import { formatIsoDate } from "../utils/dates";
import { prepareList } from "./serviceUtils";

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
  return prepareList(ANNOUNCEMENTS).sort(byNewestDate).map(enrichDatedItem);
}

export async function getNewsItems() {
  return prepareList(NEWS_ITEMS).sort(byNewestDate).map(enrichDatedItem);
}

export async function getNewsFeed() {
  const [announcements, news] = await Promise.all([
    getAnnouncements(),
    getNewsItems(),
  ]);
  return { announcements, news };
}
