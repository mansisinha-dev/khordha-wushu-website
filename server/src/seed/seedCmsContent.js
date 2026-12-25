import { CmsRecord } from "../models/CmsRecord.js";
import * as site from "./seedDataSite.js";
import * as showcase from "./seedDataShowcase.js";

function buildSeedRecords() {
  const docs = [];
  const pushMany = (moduleKey, items, mapFn = (x) => x) => {
    (items || []).forEach((item, idx) => {
      const { visible, displayOrder, ...rest } = mapFn(item);
      docs.push({
        moduleKey,
        visible: visible !== false,
        displayOrder: typeof displayOrder === "number" ? displayOrder : idx + 1,
        data: rest,
      });
    });
  };
  const pushOne = (moduleKey, data) => {
    docs.push({ moduleKey, visible: true, displayOrder: 1, data });
  };

  const s = site.SITE_SETTINGS;
  pushOne("hero", {
    hqBadge: s.hqBadge,
    tagline: s.tagline,
    heroSummary: s.heroSummary,
    heroImage: s.heroImage,
  });
  pushOne("about", {
    heading: site.ABOUT_STORY.heading,
    paragraph1: site.ABOUT_STORY.paragraphs?.[0]?.text || "",
    paragraph2: site.ABOUT_STORY.paragraphs?.[1]?.text || "",
    image: site.ABOUT_STORY.image,
    imageAlt: site.ABOUT_STORY.imageAlt,
    vision: site.VISION_MISSION.vision,
    mission: site.VISION_MISSION.mission,
  });
  pushOne("contact", {
    ...s.contactInfo,
    contactTopics: s.contactTopics,
  });
  pushOne("appearance", {
    districtName: s.districtName,
    shortName: s.shortName,
    logo: s.logo || "/assets/khurda-logo.webp",
    partnerStripPosition: s.partnerStripPosition,
    newsLimit: s.newsLimit,
    footerSummary: s.footer.summary,
  });
  pushOne("look", {
    hideInternational: s.hideInternational,
    rightNote: s.footer.rightNote,
  });

  pushMany("values", site.CORE_VALUES);
  pushMany("testimonials", site.TESTIMONIALS);
  pushMany("stats", site.STATS);
  pushMany("recognitions", site.RECOGNITIONS);
  pushMany("faqs", site.FAQS);
  pushMany("partners", site.PARTNERS);
  pushMany("announcements", showcase.ANNOUNCEMENTS);
  pushMany("news", showcase.NEWS_ITEMS);
  pushMany("events", showcase.EVENTS_LIST);
  pushMany("videos", showcase.HIGHLIGHT_VIDEOS);
  pushMany("achievements", showcase.ACHIEVEMENTS);
  pushMany("dojos", showcase.DOJOS);
  pushMany("members", showcase.MEMBERS_FLAT);

  return { docs, albums: showcase.GALLERY_ALBUMS || [] };
}

export async function ensureInitialCmsContent(RecordModel = CmsRecord) {
  const count = await RecordModel.countDocuments({
    moduleKey: { $ne: "__meta_seed_roles" },
  });
  if (count > 0) {
    return { seededCms: false, count };
  }

  const { docs, albums } = buildSeedRecords();
  for (let aIdx = 0; aIdx < albums.length; aIdx++) {
    const alb = albums[aIdx];
    const createdAlbum = await RecordModel.create({
      moduleKey: "albums",
      visible: alb.visible !== false,
      displayOrder:
        typeof alb.displayOrder === "number" ? alb.displayOrder : aIdx + 1,
      data: {
        title: alb.title,
        subtitle: alb.subtitle,
        cover: alb.cover,
        sample: Boolean(alb.sample),
      },
    });
    (alb.photos || []).forEach((ph, pIdx) => {
      docs.push({
        moduleKey: "photos",
        visible: true,
        displayOrder: pIdx + 1,
        data: {
          albumId: String(createdAlbum._id),
          src: ph.src,
          title: ph.title,
          event: ph.event,
          date: ph.date,
          caption: ph.caption,
          sample: Boolean(alb.sample),
        },
      });
    });
  }
  await RecordModel.insertMany(docs);
  return { seededCms: true, count: docs.length + albums.length };
}
