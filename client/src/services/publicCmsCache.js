import { apiUrl } from "./apiBase.js";

let cmsPromise = null;

export function clearPublicCmsCache() {
  cmsPromise = null;
}

export async function loadPublicCmsData() {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return null;
  }
  const isDev = Boolean(import.meta.env?.DEV);
  if (!cmsPromise) {
    cmsPromise = fetch(apiUrl("/api/cms/public"), { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Unable to load website content. Please try again.");
        }
        const body = await res.json();
        if (!body?.data) {
          throw new Error("Unable to load website content. Please try again.");
        }
        return body.data;
      })
      .catch((err) => {
        cmsPromise = null;
        if (isDev) return null;
        throw err;
      });
  }
  return cmsPromise;
}

export async function getPublicCmsSlice(key) {
  const data = await loadPublicCmsData();
  if (!data || !(key in data)) return undefined;
  return data[key];
}
