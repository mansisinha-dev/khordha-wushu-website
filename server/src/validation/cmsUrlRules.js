import { z } from "zod";
import { config } from "../config/env.js";

const SAFE_ASSET_RE = /^\/assets\/[a-zA-Z0-9][a-zA-Z0-9/._-]*$/;
const YOUTUBE_RE =
  /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)[\w-]{6,}/;
const DIRECT_VIDEO_RE =
  /^https:\/\/(res\.cloudinary\.com\/[^/]+\/video\/|.*\.(mp4|webm|mov)(\?.*)?$)/i;

function isOwnCloudinaryUrl(parsed) {
  const configuredCloud = config.cloudinary.cloudName;
  if (!configuredCloud || parsed.hostname !== "res.cloudinary.com") return true;
  return parsed.pathname.startsWith(`/${configuredCloud}/`);
}

function isValidHttpsUrl(v) {
  try {
    const parsed = new URL(v);
    return parsed.protocol === "https:" && isOwnCloudinaryUrl(parsed);
  } catch {
    return false;
  }
}

export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date");

export const optionalHttpsOrAsset = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) =>
      !v || (!v.includes("..") && SAFE_ASSET_RE.test(v)) || isValidHttpsUrl(v),
    {
      message:
        "Link must be /assets/... or a valid https:// URL from an allowed host",
    },
  );

export const optionalHttpsUrl = z
  .string()
  .trim()
  .max(400)
  .refine((v) => !v || isValidHttpsUrl(v), {
    message: "URL must be a valid https:// link",
  });

export const optionalVideoUrl = z
  .string()
  .trim()
  .max(400)
  .refine(
    (v) =>
      !v ||
      YOUTUBE_RE.test(v) ||
      (DIRECT_VIDEO_RE.test(v) && isValidHttpsUrl(v)),
    {
      message:
        "Use a valid https:// YouTube link, your Cloudinary video URL, or .mp4/.webm URL",
    },
  );
