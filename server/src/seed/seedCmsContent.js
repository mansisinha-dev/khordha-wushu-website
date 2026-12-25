import { CmsRecord } from "../models/CmsRecord.js";

async function loadClientInitialData() {
  const [site, gov, newsEvents, showcase] = await Promise.all([
    import("../../../client/src/data/siteConfig.js"),
    import("../../../client/src/data/aboutGovernance.js"),
    import("../../../client/src/data/landingNewsEvents.js"),
    import("../../../client/src/data/landingShowcase.js"),
  ]);
  return { site, gov, newsEvents, showcase };
}

function buildSeedRecords({ site, gov, newsEvents, showcase }) {
  const docs = [];
  const pushMany = (moduleKey, items, mapFn = (x) => x) => {
    (items || []).forEach((item, idx) => {
      const { id: _id, visible, displayOrder, ...rest } = mapFn(item);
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
    heading: gov.ABOUT_STORY.heading,
    paragraph1: gov.ABOUT_STORY.paragraphs?.[0]?.text || "",
    paragraph2: gov.ABOUT_STORY.paragraphs?.[1]?.text || "",
    image: gov.ABOUT_STORY.image,
    imageAlt: gov.ABOUT_STORY.imageAlt,
    vision: gov.VISION_MISSION.vision,
    mission: gov.VISION_MISSION.mission,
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

  pushMany("values", gov.CORE_VALUES);
  pushMany("testimonials", gov.TESTIMONIALS);
  pushMany("stats", site.STATS);
  pushMany("announcements", newsEvents.ANNOUNCEMENTS);
  pushMany("news", newsEvents.NEWS_ITEMS);
  pushMany("events", newsEvents.EVENTS_LIST);
  pushMany(
    "videos",
    showcase.HIGHLIGHT_VIDEOS,
    ({ highlights: _h, ...v }) => v,
  );
  pushMany("achievements", showcase.ACHIEVEMENTS);
  pushMany("dojos", showcase.DOJOS);

  const flatMembers = [];
  ["tier1", "tier2", "tier3"].forEach((tier) => {
    (gov.MEMBERS_HIERARCHY[tier] || []).forEach((m) => {
      flatMembers.push({ ...m, tier });
    });
  });
  pushMany("members", flatMembers);

  pushMany(
    "recognitions",
    gov.RECOGNITIONS,
    ({ certificatePlaceholder, ...r }) => ({
      ...r,
      refLabel: certificatePlaceholder?.refLabel || "",
      validityLabel: certificatePlaceholder?.validityLabel || "",
      signatoryLabel: certificatePlaceholder?.signatoryLabel || "",
      note: certificatePlaceholder?.note || "",
    }),
  );

  pushMany("faqs", gov.FAQS);
  pushMany("partners", site.PARTNERS);
  return { docs, albums: showcase.GALLERY_ALBUMS || [] };
}

export async function ensureInitialCmsContent() {
  const count = await CmsRecord.countDocuments();
  if (count > 0) {
    const existingPartners = await CmsRecord.find({ moduleKey: "partners" });
    const hasSponsor = existingPartners.some((doc) =>
      /sponsor/i.test(`${doc.data?.code || ""} ${doc.data?.role || ""}`),
    );
    if (!hasSponsor && existingPartners.length <= 2) {
      const sources = await loadClientInitialData().catch(() => null);
      const defaults = (sources?.site?.PARTNERS || []).filter((p) =>
        /sponsor/i.test(`${p.code || ""} ${p.role || ""}`),
      );
      if (defaults.length) {
        await CmsRecord.insertMany(
          defaults.map((p, idx) => {
            const { id: _id, visible, displayOrder, ...rest } = p;
            return {
              moduleKey: "partners",
              visible: visible !== false,
              displayOrder:
                typeof displayOrder === "number" ? displayOrder : idx + 3,
              data: rest,
            };
          }),
        );
      }
    }
    return { seededCms: false, count };
  }

  let sources;
  try {
    sources = await loadClientInitialData();
  } catch {
    return { seededCms: false, reason: "Static client seed not available" };
  }
  const { docs, albums } = buildSeedRecords(sources);
  for (let aIdx = 0; aIdx < albums.length; aIdx++) {
    const alb = albums[aIdx];
    const createdAlbum = await CmsRecord.create({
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
  await CmsRecord.insertMany(docs);
  return { seededCms: true, count: docs.length + albums.length };
}
