import { CMS_DIRECTORY_MODULES } from "./cmsModulesDirectory.js";
import { CMS_MEDIA_AND_MEDALS_MODULES } from "./cmsModulesMedia.js";
import { CMS_CONTACT_AND_SETTINGS_MODULES } from "./cmsModulesSettings.js";
import { CMS_SITE_AND_NEWS_MODULES } from "./cmsModulesSite.js";

export const CMS_UI_MODULES = {
  ...CMS_SITE_AND_NEWS_MODULES,
  ...CMS_MEDIA_AND_MEDALS_MODULES,
  ...CMS_DIRECTORY_MODULES,
  ...CMS_CONTACT_AND_SETTINGS_MODULES,
};

export const ADMIN_MODULE_ICONS = {
  announcements: "megaphone",
  news: "newspaper",
  events: "calendar",
  albums: "layers",
  photos: "camera",
  videos: "video",
  achievements: "award",
  dojos: "mapPin",
  members: "users",
  recognitions: "fileText",
  faqs: "helpCircle",
  partners: "shield",
  hero: "compass",
  about: "building",
  values: "check",
  testimonials: "user",
  stats: "grid",
  contact: "mail",
};

export const ADMIN_CONTENT_ORDER = [
  "announcements",
  "news",
  "events",
  "partners",
  "albums",
  "photos",
  "videos",
  "achievements",
  "dojos",
  "members",
  "recognitions",
  "faqs",
  "hero",
  "about",
  "values",
  "testimonials",
  "stats",
  "contact",
];
