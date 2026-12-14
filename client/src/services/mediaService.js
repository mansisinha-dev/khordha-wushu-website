export function getImageUrl(src, fallback = "/assets/hero-wushu.webp") {
  if (typeof src !== "string") return fallback;
  const trimmed = src.trim();
  if (trimmed.startsWith("/")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return parsed.href;
  } catch {
    return fallback;
  }
  return fallback;
}
