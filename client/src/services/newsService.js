import { ANNOUNCEMENTS, NEWS_ITEMS } from "../data/landingNewsEvents";
import { prepareList } from "./serviceUtils";

export async function getAnnouncements() {
  return prepareList(ANNOUNCEMENTS);
}

export async function getNewsItems() {
  return prepareList(NEWS_ITEMS);
}

export async function getNewsFeed() {
  return {
    announcements: prepareList(ANNOUNCEMENTS),
    news: prepareList(NEWS_ITEMS),
  };
}
