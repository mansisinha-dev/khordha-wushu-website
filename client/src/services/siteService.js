import {
  GOVERNANCE_CARDS,
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PARTNERS,
  SITE_SETTINGS,
  STATS,
} from "../data/siteConfig";
import {
  ABOUT_STORY,
  CORE_VALUES,
  TESTIMONIALS,
  VISION_MISSION,
} from "../data/aboutGovernance";
import { PAGE_CONTENT } from "../data/pageContent";
import { prepareList } from "./serviceUtils";

export async function getSiteSettings() {
  return SITE_SETTINGS;
}

export async function getNavigation() {
  return {
    settings: SITE_SETTINGS,
    primary: prepareList(NAV_PRIMARY),
    more: prepareList(NAV_MORE),
  };
}

export async function getPartners() {
  return prepareList(PARTNERS);
}

export async function getStats() {
  return prepareList(STATS);
}

export async function getLandingSections() {
  return prepareList(LANDING_SECTIONS);
}

export async function getGovernanceCards() {
  return prepareList(GOVERNANCE_CARDS);
}

export async function getAboutContent() {
  return {
    story: ABOUT_STORY,
    stats: prepareList(STATS),
    visionMission: VISION_MISSION,
    coreValues: prepareList(CORE_VALUES),
    testimonials: prepareList(TESTIMONIALS),
  };
}

export async function getPageContent(pageKey) {
  return PAGE_CONTENT[pageKey] || null;
}
