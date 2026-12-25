import {
  GOVERNANCE_CARDS,
  LANDING_SECTIONS,
  NAV_MORE,
  NAV_PRIMARY,
  PAGE_SECTIONS,
  SITE_SHELL,
} from "../config/siteShell.js";
import { PAGE_CONTENT } from "../data/pageContent.js";
import { loadPublicCmsData } from "./publicCmsCache.js";
import { cachedService, cloneValue, prepareList } from "./serviceUtils.js";

export async function getSiteSettings() {
  return cachedService("siteSettings", async () => {
    const base = cloneValue(SITE_SHELL);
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
    const appearance = cms.appearance || (!cms.appearance && cms.look);
    if (appearance) {
      if (appearance.districtName) base.districtName = appearance.districtName;
      if (appearance.shortName) base.shortName = appearance.shortName;
      if (appearance.logo) base.logo = appearance.logo;
      if (appearance.partnerStripPosition) {
        base.partnerStripPosition = appearance.partnerStripPosition;
      }
      if (appearance.newsLimit !== undefined && appearance.newsLimit !== "") {
        base.newsLimit = appearance.newsLimit;
      }
      if (appearance.footerSummary !== undefined) {
        base.footer = { ...base.footer, summary: appearance.footerSummary };
      }
    }
    if (cms.look) {
      if (cms.look.hideInternational !== undefined) {
        base.hideInternational = cms.look.hideInternational;
      }
      if (cms.look.rightNote !== undefined) {
        base.footer = { ...base.footer, rightNote: cms.look.rightNote };
      }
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
    return prepareList(Array.isArray(cms?.partners) ? cms.partners : []);
  });
}

export async function getStats() {
  return cachedService("stats", async () => {
    const cms = await loadPublicCmsData();
    return prepareList(Array.isArray(cms?.stats) ? cms.stats : []);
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
    const story = {
      heading: "",
      image: "/assets/taolu-action.webp",
      imageAlt: "",
      paragraphs: [],
    };
    const visionMission = { vision: "", mission: "" };
    if (cms?.about) {
      story.heading = cms.about.heading ?? story.heading;
      story.image = cms.about.image ?? story.image;
      story.imageAlt = cms.about.imageAlt ?? story.imageAlt;
      story.paragraphs = [
        ...(cms.about.paragraph1
          ? [{ id: "story-1", text: cms.about.paragraph1 }]
          : []),
        ...(cms.about.paragraph2
          ? [{ id: "story-2", text: cms.about.paragraph2 }]
          : []),
      ];
      visionMission.vision = cms.about.vision ?? visionMission.vision;
      visionMission.mission = cms.about.mission ?? visionMission.mission;
    }
    return {
      story,
      stats: prepareList(Array.isArray(cms?.stats) ? cms.stats : []),
      visionMission,
      coreValues: prepareList(Array.isArray(cms?.values) ? cms.values : []),
      testimonials: prepareList(
        Array.isArray(cms?.testimonials) ? cms.testimonials : [],
      ),
    };
  });
}

export async function getPageContent(pageKey) {
  return cachedService(`pageContent:${pageKey}`, () =>
    cloneValue(PAGE_CONTENT[pageKey] || null),
  );
}
