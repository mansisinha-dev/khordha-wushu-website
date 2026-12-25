import { createHash } from "node:crypto";
import express from "express";

const ALLOWED_TYPES = new Set(["image", "video"]);
const IMAGE_FORMATS = "jpg,jpeg,png,webp,avif";
const VIDEO_FORMATS = "mp4,webm,mov";
const IMAGE_MAX_BYTES = 10 * 1024 * 1024;
const VIDEO_MAX_BYTES = 50 * 1024 * 1024;

const IMAGE_UPLOAD_PERMS = [
  "home.hero.edit",
  "about.story.edit",
  "news.announcements.create",
  "news.announcements.edit",
  "news.articles.create",
  "news.articles.edit",
  "events.list.create",
  "events.list.edit",
  "gallery.albums.create",
  "gallery.albums.edit",
  "gallery.photos.create",
  "gallery.photos.edit",
  "gallery.videos.create",
  "gallery.videos.edit",
  "achievements.records.create",
  "achievements.records.edit",
  "dojos.list.create",
  "dojos.list.edit",
  "members.list.create",
  "members.list.edit",
  "recognitions.docs.create",
  "recognitions.docs.edit",
  "global.partners.create",
  "global.partners.edit",
  "global.navbar.edit",
  "global.look.edit",
];

const VIDEO_UPLOAD_PERMS = ["gallery.videos.create", "gallery.videos.edit"];

function hasAnyPerm(auth, list) {
  if (auth?.isPlatformAdmin) return true;
  const held = new Set(auth?.permissions || []);
  return list.some((code) => held.has(code));
}

function buildSignature(params, apiSecret) {
  const serialized = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== "")
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(`${serialized}${apiSecret}`).digest("hex");
}

export function createMediaRouter(middleware) {
  const router = express.Router();

  router.post("/signature", middleware.requireAuth, (req, res) => {
    const requestedType =
      req.body?.resourceType === undefined
        ? "image"
        : String(req.body.resourceType).trim();
    if (!ALLOWED_TYPES.has(requestedType)) {
      return res
        .status(400)
        .json({ error: "Unsupported upload type; choose image or video." });
    }
    const resourceType = requestedType;
    const requiredPerms =
      resourceType === "video" ? VIDEO_UPLOAD_PERMS : IMAGE_UPLOAD_PERMS;
    if (!hasAnyPerm(req.auth, requiredPerms)) {
      return res.status(403).json({
        error:
          resourceType === "video"
            ? "Permission denied (gallery.videos.create or gallery.videos.edit)"
            : "Permission denied: media upload requires create or edit access to a media section",
      });
    }

    const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
    const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
    const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();
    const uploadPreset = String(
      process.env.CLOUDINARY_UPLOAD_PRESET || "",
    ).trim();
    const folder = String(
      process.env.CLOUDINARY_FOLDER || "khurda-wushu",
    ).trim();
    const allowedFormats =
      resourceType === "video" ? VIDEO_FORMATS : IMAGE_FORMATS;
    const maxFileSize =
      resourceType === "video" ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES;

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const paramsToSign = {
        allowed_formats: allowedFormats,
        folder,
        timestamp,
      };
      if (uploadPreset) paramsToSign.upload_preset = uploadPreset;
      const signature = buildSignature(paramsToSign, apiSecret);
      return res.json({
        configured: true,
        mode: "signed",
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder,
        resourceType,
        allowedFormats,
        maxFileSize,
        ...(uploadPreset ? { uploadPreset } : {}),
      });
    }

    if (process.env.NODE_ENV === "development" && cloudName && uploadPreset) {
      return res.json({
        configured: true,
        mode: "unsigned",
        cloudName,
        uploadPreset,
        folder,
        resourceType,
        allowedFormats,
        maxFileSize,
      });
    }

    return res.json({
      configured: false,
      mode: "unconfigured",
      message:
        "Configure signed Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, and signed CLOUDINARY_UPLOAD_PRESET) in server/.env, or paste an https:// URL directly.",
    });
  });

  return router;
}
