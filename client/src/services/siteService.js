import {
  GOVERNANCE_CARDS,
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PAGE_SECTIONS,
  PARTNERS,
  SITE_SETTINGS,
  STATS,
} from "../data/siteConfig.js";
import {
  ABOUT_STORY,
  CORE_VALUES,
  TESTIMONIALS,
  VISION_MISSION,
} from "../data/aboutGovernance.js";
import { PAGE_CONTENT } from "../data/pageContent.js";
import { cachedService, cloneValue, prepareList } from "./serviceUtils.js";

export async function getSiteSettings() {
  return cachedService("siteSettings", () => cloneValue(SITE_SETTINGS));
}

export async function getNavigation() {
  return cachedService("navigation", () => ({
    settings: cloneValue(SITE_SETTINGS),
    primary: prepareList(NAV_PRIMARY),
    more: prepareList(NAV_MORE),
  }));
}

export async function getPartners() {
  return cachedService("partners", () => prepareList(PARTNERS));
}

export async function getStats() {
  return cachedService("stats", () => prepareList(STATS));
}

export async function getLandingSections() {
  return cachedService("landingSections", () => prepareList(LANDING_SECTIONS));
}

export async function getPageSectionsMap() {
  return cachedService("pageSectionsMap", () => cloneValue(PAGE_SECTIONS));
}

export async function getGovernanceCards() {
  return cachedService("governanceCards", () => prepareList(GOVERNANCE_CARDS));
}

export async function getAboutContent() {
  return cachedService("aboutContent", () => ({
    story: cloneValue(ABOUT_STORY),
    stats: prepareList(STATS),
    visionMission: cloneValue(VISION_MISSION),
    coreValues: prepareList(CORE_VALUES),
    testimonials: prepareList(TESTIMONIALS),
  }));
}

export async function getPageContent(pageKey) {
  return cachedService(`pageContent:${pageKey}`, () =>
    cloneValue(PAGE_CONTENT[pageKey] || null),
  );
}
