const SAFE_ASSET_RE = /^\/assets\/[a-zA-Z0-9][a-zA-Z0-9/._-]*$/;

export function getImageUrl(src, fallback = "/assets/hero-wushu.webp") {
  if (typeof src !== "string") return fallback;
  const trimmed = src.trim();
  if (!trimmed.includes("..") && SAFE_ASSET_RE.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return parsed.href;
  } catch {
    return fallback;
  }
  return fallback;
}
