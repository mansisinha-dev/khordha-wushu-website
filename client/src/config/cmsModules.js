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
