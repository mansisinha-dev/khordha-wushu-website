import { clearPublicCmsCache } from "./publicCmsCache.js";

const serviceCache = new Map();

export function cloneValue(value) {
  if (value === undefined || value === null) return value;
  return structuredClone(value);
}

export function prepareList(items) {
  return cloneValue(items)
    .filter((item) => item.visible !== false)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
}

export function clearServiceCache() {
  serviceCache.clear();
  clearPublicCmsCache();
}

export function cachedService(key, loader) {
  if (!serviceCache.has(key)) {
    const pending = Promise.resolve()
      .then(loader)
      .catch((err) => {
        serviceCache.delete(key);
        throw err;
      });
    serviceCache.set(key, pending);
  }
  return serviceCache.get(key).then(cloneValue);
}
