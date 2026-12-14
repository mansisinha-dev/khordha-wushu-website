import { useEffect } from "react";
import { getSiteSettings } from "../services/siteService";
import { useAsyncData } from "./useAsyncData";

export function useDocumentTitle(path) {
  const { data: settings } = useAsyncData(getSiteSettings);

  useEffect(() => {
    const seo = settings?.seo;
    if (!seo) return;

    const label = seo.pageTitles?.[path] || "Page Not Found";
    document.title =
      path === "/" ? seo.homeTitle : `${label} · ${seo.baseTitle}`;

    const meta = document.querySelector('meta[name="description"]');
    if (meta && seo.description) {
      meta.setAttribute("content", seo.description);
    }
  }, [path, settings]);
}
