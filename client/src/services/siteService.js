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
    if (cms.look) {
      base.districtName = cms.look.districtName ?? base.districtName;
      base.shortName = cms.look.shortName ?? base.shortName;
      base.partnerStripPosition =
        cms.look.partnerStripPosition ?? base.partnerStripPosition;
      base.newsLimit = cms.look.newsLimit ?? base.newsLimit;
      base.hideInternational =
        cms.look.hideInternational ?? base.hideInternational;
      base.footer = {
        ...base.footer,
        summary: cms.look.footerSummary ?? base.footer.summary,
        rightNote: cms.look.rightNote ?? base.footer.rightNote,
      };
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
