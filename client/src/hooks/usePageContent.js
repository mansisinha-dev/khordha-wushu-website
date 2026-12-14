import { useCallback } from "react";
import { getPageContent } from "../services/siteService";
import { useAsyncData } from "./useAsyncData";

export function usePageContent(pageKey) {
  const loader = useCallback(() => getPageContent(pageKey), [pageKey]);
  return useAsyncData(loader);
}
