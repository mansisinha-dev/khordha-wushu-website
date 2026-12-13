import { useState } from "react";
import { getSiteSettings } from "../services/siteService";
import { useAsyncData } from "./useAsyncData";

export function useDemoSettings() {
  const { data: settings } = useAsyncData(getSiteSettings);
  const [overrides, setOverrides] = useState({});

  const defaultPartnerPos = settings?.partnerStripPosition || "top";
  const defaultNewsLimit = settings?.newsLimit || "all";
  const defaultHideIntl = Boolean(settings?.hideInternational);

  return {
    partnerPos: import.meta.env.DEV
      ? (overrides.partnerPos ?? defaultPartnerPos)
      : defaultPartnerPos,
    setPartnerPos: (val) =>
      setOverrides((prev) => ({ ...prev, partnerPos: val })),
    newsLimit: import.meta.env.DEV
      ? (overrides.newsLimit ?? defaultNewsLimit)
      : defaultNewsLimit,
    setNewsLimit: (val) =>
      setOverrides((prev) => ({ ...prev, newsLimit: val })),
    hideIntl: import.meta.env.DEV
      ? (overrides.hideIntl ?? defaultHideIntl)
      : defaultHideIntl,
    setHideIntl: (val) => setOverrides((prev) => ({ ...prev, hideIntl: val })),
    resetDemoSettings: () => setOverrides({}),
  };
}
