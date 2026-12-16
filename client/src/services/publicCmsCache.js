let cmsPromise = null;

export function clearPublicCmsCache() {
  cmsPromise = null;
}

export async function loadPublicCmsData() {
  if (typeof window === "undefined" || typeof fetch !== "function") {
    return null;
  }
  if (!cmsPromise) {
    cmsPromise = fetch("/api/cms/public", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => body?.data || null)
      .catch(() => null);
  }
  return cmsPromise;
}

export async function getPublicCmsSlice(key) {
  const data = await loadPublicCmsData();
  if (!data || !(key in data)) return undefined;
  return data[key];
}
