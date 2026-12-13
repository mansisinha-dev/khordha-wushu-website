import { useState } from "react";
import { SITE_SETTINGS } from "../data/siteConfig";

export function useDemoSettings() {
  const [partnerPos, setPartnerPos] = useState(
    SITE_SETTINGS.partnerStripPosition,
  );
  const [newsLimit, setNewsLimit] = useState(SITE_SETTINGS.newsLimit);
  const [hideIntl, setHideIntl] = useState(SITE_SETTINGS.hideInternational);

  const resetDemoSettings = () => {
    setPartnerPos(SITE_SETTINGS.partnerStripPosition);
    setNewsLimit(SITE_SETTINGS.newsLimit);
    setHideIntl(SITE_SETTINGS.hideInternational);
  };

  return {
    partnerPos: import.meta.env.DEV
      ? partnerPos
      : SITE_SETTINGS.partnerStripPosition,
    setPartnerPos,
    newsLimit: import.meta.env.DEV ? newsLimit : SITE_SETTINGS.newsLimit,
    setNewsLimit,
    hideIntl: import.meta.env.DEV ? hideIntl : SITE_SETTINGS.hideInternational,
    setHideIntl,
    resetDemoSettings,
  };
}
