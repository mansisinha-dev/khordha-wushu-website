export function safeUrl(url, fallback = "#") {
  if (typeof url !== "string") return fallback;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("//")) return fallback;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "mailto:" ||
      parsed.protocol === "tel:"
    ) {
      return parsed.href;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

export function getYouTubeEmbedUrl(url) {
  if (typeof url !== "string") return "";
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return "";
    const host = parsed.hostname.toLowerCase();
    if (!YOUTUBE_HOSTS.has(host)) return "";

    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v") || "";
    } else {
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (segments[0] === "embed" || segments[0] === "shorts") {
        videoId = segments[1] || "";
      }
    }

    if (!YOUTUBE_ID_RE.test(videoId)) return "";
    return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
  } catch {
    return "";
  }
}

export function getDirectVideoUrl(url) {
  if (typeof url !== "string") return "";
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== "https:") return "";
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.toLowerCase();
    if (
      (host === "res.cloudinary.com" && pathname.includes("/video/")) ||
      /\.(mp4|webm|mov)$/.test(pathname)
    ) {
      return parsed.href;
    }
    return "";
  } catch {
    return "";
  }
}
