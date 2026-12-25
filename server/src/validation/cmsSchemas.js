import { z } from "zod";
import { PHONE_REGEX } from "./enquirySchema.js";

const SAFE_ASSET_RE = /^\/assets\/[a-zA-Z0-9][a-zA-Z0-9/._-]*$/;

function isOwnCloudinaryUrl(parsed) {
  const configuredCloud = String(
    process.env.CLOUDINARY_CLOUD_NAME || "",
  ).trim();
  if (!configuredCloud || parsed.hostname !== "res.cloudinary.com") return true;
  return parsed.pathname.startsWith(`/${configuredCloud}/`);
}

function isValidHttpsUrl(v) {
  try {
    const parsed = new URL(v);
    return parsed.protocol === "https:" && isOwnCloudinaryUrl(parsed);
  } catch {
    return false;
  }
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date");
const optionalHttpsOrAsset = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) =>
      !v || (!v.includes("..") && SAFE_ASSET_RE.test(v)) || isValidHttpsUrl(v),
    {
      message:
        "Link must be /assets/... or a valid https:// URL from an allowed host",
    },
  );
const optionalHttpsUrl = z
  .string()
  .trim()
  .max(400)
  .refine((v) => !v || isValidHttpsUrl(v), {
    message: "URL must be a valid https:// link",
  });
const YOUTUBE_RE =
  /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]{6,}/;
const DIRECT_VIDEO_RE =
  /^https:\/\/(res\.cloudinary\.com\/[^/]+\/video\/|.*\.(mp4|webm|mov)(\?.*)?$)/i;

const optionalVideoUrl = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) =>
      !v ||
      YOUTUBE_RE.test(v) ||
      (DIRECT_VIDEO_RE.test(v) && isValidHttpsUrl(v)),
    {
      message:
        "Use a valid https:// YouTube link, your Cloudinary video URL, or .mp4/.webm URL",
    },
  );

const subEventSchema = z.object({
  id: z.string().trim().max(60).optional(),
  name: z.string().trim().min(1).max(100),
  division: z.string().trim().min(1).max(80),
  schedule: z.string().trim().min(1).max(80),
  mat: z.string().trim().max(40).default("Mat TBA"),
});

export const CMS_MODULES = {
  hero: {
    permPrefix: "home.hero",
    kind: "one",
    schema: z.object({
      hqBadge: z.string().trim().max(60).default(""),
      tagline: z.string().trim().min(2).max(100),
      heroSummary: z.string().trim().min(5).max(320),
      heroImage: optionalHttpsOrAsset.default("/assets/hero-wushu.webp"),
    }),
  },
  about: {
    permPrefix: "about.story",
    kind: "one",
    schema: z.object({
      heading: z.string().trim().min(2).max(100),
      paragraph1: z.string().trim().min(5).max(800),
      paragraph2: z.string().trim().max(800).default(""),
      image: optionalHttpsOrAsset.default("/assets/taolu-action.webp"),
      imageAlt: z.string().trim().max(120).default(""),
      vision: z.string().trim().min(5).max(450),
      mission: z.string().trim().min(5).max(450),
    }),
  },
  values: {
    permPrefix: "about.values",
    kind: "many",
    schema: z.object({
      title: z.string().trim().min(2).max(60),
      desc: z.string().trim().min(4).max(220),
    }),
  },
  testimonials: {
    permPrefix: "about.testimonials",
    kind: "many",
    schema: z.object({
      name: z.string().trim().min(2).max(80),
      role: z.string().trim().min(2).max(80),
      quote: z.string().trim().min(5).max(400),
      sample: z.boolean().default(false),
    }),
  },
  stats: {
    permPrefix: "home.stats",
    kind: "many",
    schema: z.object({
      num: z.string().trim().min(1).max(16),
      label: z.string().trim().min(2).max(60),
      sample: z.boolean().default(false),
    }),
  },
  announcements: {
    permPrefix: "news.announcements",
    kind: "many",
    schema: z.object({
      badge: z.string().trim().min(2).max(30),
      docCode: z.string().trim().max(30).default(""),
      docTitle: z.string().trim().min(2).max(140),
      text: z.string().trim().min(5).max(200),
      publishedOn: isoDate,
      attachmentUrl: optionalHttpsOrAsset.default(""),
      details: z.string().trim().min(5).max(2000),
      sample: z.boolean().default(false),
    }),
  },
  news: {
    permPrefix: "news.articles",
    kind: "many",
    schema: z.object({
      title: z.string().trim().min(2).max(140),
      publishedOn: isoDate,
      image: optionalHttpsOrAsset.default("/assets/taolu-action.webp"),
      summary: z.string().trim().min(5).max(300),
      body: z.string().trim().min(5).max(5000),
      isRecent: z.boolean().default(false),
      sample: z.boolean().default(false),
    }),
  },
  events: {
    permPrefix: "events.list",
    kind: "many",
    schema: z
      .object({
        type: z.enum(["Event", "Camp", "Other Activity"]),
        title: z.string().trim().min(2).max(140),
        startDate: isoDate,
        endDate: isoDate.optional().or(z.literal("")),
        venue: z.string().trim().min(2).max(160),
        image: optionalHttpsOrAsset.default("/assets/hero-wushu.webp"),
        summary: z.string().trim().min(5).max(300),
        circularCode: z.string().trim().max(30).default(""),
        circularNotes: z.string().trim().max(2000).default(""),
        subEvents: z.array(subEventSchema).max(20).default([]),
        sample: z.boolean().default(false),
      })
      .refine((v) => !v.endDate || v.endDate >= v.startDate, {
        message: "End date cannot be before Start date",
      }),
  },
  albums: {
    permPrefix: "gallery.albums",
    kind: "many",
    schema: z.object({
      title: z.string().trim().min(2).max(100),
      subtitle: z.string().trim().max(160).default(""),
      cover: optionalHttpsOrAsset.default("/assets/championship-podium.webp"),
      sample: z.boolean().default(false),
    }),
  },
  photos: {
    permPrefix: "gallery.photos",
    kind: "many",
    schema: z.object({
      albumId: z.string().trim().min(1).max(80),
      src: optionalHttpsOrAsset.default("/assets/taolu-action.webp"),
      title: z.string().trim().min(2).max(100),
      event: z.string().trim().max(80).default(""),
      date: z.string().trim().max(30).default(""),
      caption: z.string().trim().max(240).default(""),
      sample: z.boolean().default(false),
    }),
  },
  videos: {
    permPrefix: "gallery.videos",
    kind: "many",
    schema: z.object({
      title: z.string().trim().min(2).max(120),
      videoUrl: optionalVideoUrl.default(""),
      thumb: optionalHttpsOrAsset.default("/assets/sanda-leitai.webp"),
      duration: z.string().trim().max(20).default("Coming Soon"),
      date: z.string().trim().max(30).default(""),
      description: z.string().trim().max(400).default(""),
      sample: z.boolean().default(false),
    }),
  },
  achievements: {
    permPrefix: "achievements.records",
    kind: "many",
    schema: z.object({
      tournament: z.string().trim().min(2).max(140),
      level: z.enum(["International", "National", "State"]),
      ageGroup: z.enum(["Sub-Junior", "Junior", "Senior"]),
      category: z.enum(["Individual", "Team"]),
      athlete: z.string().trim().min(2).max(90),
      eventClass: z.string().trim().min(2).max(90),
      disciplineType: z.enum(["Taolu", "Sanda", "Taolu & Sanda"]),
      medal: z.string().trim().min(2).max(20),
      year: z.string().trim().min(2).max(16),
      certificateImage: optionalHttpsOrAsset.default(""),
      sample: z.boolean().default(false),
    }),
  },
  dojos: {
    permPrefix: "dojos.list",
    kind: "many",
    schema: z.object({
      name: z.string().trim().min(2).max(120),
      area: z.string().trim().min(2).max(80),
      coach: z.string().trim().min(2).max(80),
      timings: z.string().trim().min(2).max(100),
      disciplines: z.array(z.enum(["Taolu", "Sanda"])).min(1),
      ageGroup: z.string().trim().max(80).default(""),
      phone: z
        .string()
        .trim()
        .max(16)
        .refine((v) => !v || PHONE_REGEX.test(v), "Invalid phone number")
        .default(""),
      image: optionalHttpsOrAsset.default("/assets/dojo-training.webp"),
      address: z.string().trim().min(3).max(240),
      mapUrl: optionalHttpsUrl.default(""),
      sample: z.boolean().default(false),
    }),
  },
  members: {
    permPrefix: "members.list",
    kind: "many",
    schema: z.object({
      tier: z.enum(["tier1", "tier2", "tier3"]),
      initials: z.string().trim().min(1).max(4),
      name: z.string().trim().min(2).max(80),
      role: z.string().trim().min(2).max(80),
      tenure: z.string().trim().max(40).default("Pending"),
      location: z.string().trim().min(2).max(80),
      credentials: z.string().trim().max(140).default(""),
      photo: optionalHttpsOrAsset.default(""),
      bio: z.string().trim().max(600).default(""),
      sample: z.boolean().default(false),
    }),
  },
  recognitions: {
    permPrefix: "recognitions.docs",
    kind: "many",
    schema: z.object({
      body: z.string().trim().min(2).max(120),
      status: z.string().trim().min(2).max(120),
      summary: z.string().trim().min(5).max(400),
      refLabel: z.string().trim().max(80).default(""),
      validityLabel: z.string().trim().max(100).default(""),
      signatoryLabel: z.string().trim().max(100).default(""),
      note: z.string().trim().max(260).default(""),
      certificateImage: optionalHttpsOrAsset.default(""),
      sample: z.boolean().default(false),
    }),
  },
  faqs: {
    permPrefix: "faqs.presets",
    kind: "many",
    schema: z.object({
      topic: z.enum([
        "Admissions",
        "Training & Gear",
        "Competitions",
        "Safety & Rules",
      ]),
      q: z.string().trim().min(3).max(160),
      a: z.string().trim().min(5).max(1000),
    }),
  },
  partners: {
    permPrefix: "global.partners",
    kind: "many",
    schema: z.object({
      code: z.string().trim().min(1).max(16),
      name: z.string().trim().min(2).max(90),
      role: z.string().trim().min(2).max(80),
      logo: optionalHttpsOrAsset.default("/assets/khurda-logo.webp"),
      sample: z.boolean().default(false),
    }),
  },
  contact: {
    permPrefix: "contact.channels",
    kind: "one",
    schema: z.object({
      stateTrainingHq: z.string().trim().max(240).default(""),
      stateOffice: z.string().trim().max(240).default(""),
      correspondence: z.string().trim().max(240).default(""),
      statePhones: z.array(z.string().trim().min(4).max(30)).default([]),
      districtPhone: z
        .string()
        .trim()
        .max(16)
        .refine((v) => !v || PHONE_REGEX.test(v), "Invalid phone number")
        .default(""),
      email: z.string().trim().email().max(120),
      mapQueryUrl: optionalHttpsUrl.default(""),
      mapEmbedUrl: optionalHttpsUrl.default(""),
      footerLocation: z.string().trim().max(180).default(""),
      contactTopics: z
        .array(z.string().trim().min(1).max(80))
        .default(["General Inquiry"]),
    }),
  },
  look: {
    permPrefix: "global.look",
    kind: "one",
    schema: z.object({
      districtName: z
        .string()
        .trim()
        .max(80)
        .default("Khurda District Wushu Association"),
      shortName: z.string().trim().max(40).default("KHURDA DISTRICT WUSHU"),
      logo: optionalHttpsOrAsset.default("/assets/khurda-logo.webp"),
      partnerStripPosition: z.enum(["top", "bottom"]).default("top"),
      newsLimit: z
        .string()
        .trim()
        .regex(/^(all|\d{1,2})$/, "Enter 'all' or a numeric card count")
        .default("all"),
      hideInternational: z.boolean().default(false),
      footerSummary: z.string().trim().max(240).default(""),
      rightNote: z.string().trim().max(80).default(""),
    }),
  },
  appearance: {
    permPrefix: "global.navbar",
    kind: "one",
    schema: z.object({
      districtName: z
        .string()
        .trim()
        .max(80)
        .default("Khurda District Wushu Association"),
      shortName: z.string().trim().max(40).default("KHURDA DISTRICT WUSHU"),
      logo: optionalHttpsOrAsset.default("/assets/khurda-logo.webp"),
      partnerStripPosition: z.enum(["top", "bottom"]).default("top"),
      newsLimit: z
        .string()
        .trim()
        .regex(/^(all|\d{1,2})$/, "Enter 'all' or a numeric card count")
        .default("all"),
      footerSummary: z.string().trim().max(240).default(""),
    }),
  },
};
