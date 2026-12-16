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
import { loadPublicCmsData } from "./publicCmsCache.js";
import { cachedService, cloneValue, prepareList } from "./serviceUtils.js";

export async function getSiteSettings() {
  return cachedService("siteSettings", async () => {
    const base = cloneValue(SITE_SETTINGS);
    const cms = await loadPublicCmsData();
    if (!cms) return base;
    if (cms.hero) {
      Object.assign(base, {
        hqBadge: cms.hero.hqBadge ?? base.hqBadge,
        tagline: cms.hero.tagline ?? base.tagline,
        heroSummary: cms.hero.heroSummary ?? base.heroSummary,
        heroImage: cms.hero.heroImage ?? base.heroImage,
      });
    }
    if (cms.contact) {
      base.contactInfo = { ...base.contactInfo, ...cms.contact };
      if (Array.isArray(cms.contact.contactTopics)) {
        base.contactTopics = cms.contact.contactTopics;
      }
    }
    const applySitePrefs = (src) => {
      if (!src) return;
      if (src.districtName) base.districtName = src.districtName;
      if (src.shortName) base.shortName = src.shortName;
      if (src.logo) base.logo = src.logo;
      if (src.partnerStripPosition)
        base.partnerStripPosition = src.partnerStripPosition;
      if (src.newsLimit !== undefined && src.newsLimit !== "")
        base.newsLimit = src.newsLimit;
      if (src.hideInternational !== undefined)
        base.hideInternational = src.hideInternational;
      base.footer = {
        ...base.footer,
        summary: src.footerSummary ?? base.footer.summary,
        rightNote: src.rightNote ?? base.footer.rightNote,
      };
    };
    const lookTime = cms.look?.updatedAt
      ? new Date(cms.look.updatedAt).getTime()
      : 0;
    const appTime = cms.appearance?.updatedAt
      ? new Date(cms.appearance.updatedAt).getTime()
      : 0;
    if (lookTime >= appTime) {
      applySitePrefs(cms.appearance);
      applySitePrefs(cms.look);
    } else {
      applySitePrefs(cms.look);
      applySitePrefs(cms.appearance);
    }
    return base;
  });
}

export async function getNavigation() {
  const settings = await getSiteSettings();
  return {
    settings,
    primary: prepareList(NAV_PRIMARY),
    more: prepareList(NAV_MORE),
  };
}

export async function getPartners() {
  return cachedService("partners", async () => {
    const cms = await loadPublicCmsData();
    return prepareList(Array.isArray(cms?.partners) ? cms.partners : PARTNERS);
  });
}

export async function getStats() {
  return cachedService("stats", async () => {
    const cms = await loadPublicCmsData();
    return prepareList(Array.isArray(cms?.stats) ? cms.stats : STATS);
  });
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
  return cachedService("aboutContent", async () => {
    const cms = await loadPublicCmsData();
    const story = cloneValue(ABOUT_STORY);
    const visionMission = cloneValue(VISION_MISSION);
    if (cms?.about) {
      story.heading = cms.about.heading ?? story.heading;
      story.image = cms.about.image ?? story.image;
      story.imageAlt = cms.about.imageAlt ?? story.imageAlt;
      story.paragraphs = [
        { id: "story-1", text: cms.about.paragraph1 || "" },
        ...(cms.about.paragraph2
          ? [{ id: "story-2", text: cms.about.paragraph2 }]
          : []),
      ];
      visionMission.vision = cms.about.vision ?? visionMission.vision;
      visionMission.mission = cms.about.mission ?? visionMission.mission;
    }
    return {
      story,
      stats: prepareList(Array.isArray(cms?.stats) ? cms.stats : STATS),
      visionMission,
      coreValues: prepareList(
        Array.isArray(cms?.values) ? cms.values : CORE_VALUES,
      ),
      testimonials: prepareList(
        Array.isArray(cms?.testimonials) ? cms.testimonials : TESTIMONIALS,
      ),
    };
  });
}

export async function getPageContent(pageKey) {
  return cachedService(`pageContent:${pageKey}`, () =>
    cloneValue(PAGE_CONTENT[pageKey] || null),
  );
}
