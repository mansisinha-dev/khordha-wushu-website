import {
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PARTNERS,
  SITE_SETTINGS,
  STATS,
} from "../data/siteConfig";
import {
  CORE_VALUES,
  TESTIMONIALS,
  VISION_MISSION,
} from "../data/aboutGovernance";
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

export async function getAboutContent() {
  return {
    stats: prepareList(STATS),
    visionMission: VISION_MISSION,
    coreValues: prepareList(CORE_VALUES),
    testimonials: prepareList(TESTIMONIALS),
  };
}
