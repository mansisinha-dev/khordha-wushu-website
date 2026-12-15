import { createHash } from "node:crypto";
import express from "express";

const ALLOWED_TYPES = new Set(["image", "video", "auto"]);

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
    const requestedType = String(req.body?.resourceType || "image").trim();
    const resourceType = ALLOWED_TYPES.has(requestedType)
      ? requestedType
      : "image";
    const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
    const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
    const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();
    const uploadPreset = String(
      process.env.CLOUDINARY_UPLOAD_PRESET || "",
    ).trim();
    const folder = String(
      process.env.CLOUDINARY_FOLDER || "khurda-wushu",
    ).trim();

    if (cloudName && apiKey && apiSecret) {
      const timestamp = Math.floor(Date.now() / 1000);
      const signature = buildSignature({ folder, timestamp }, apiSecret);
      res.json({
        configured: true,
        mode: "signed",
        cloudName,
        apiKey,
        timestamp,
        signature,
        folder,
        resourceType,
      });
      return;
    }

    if (cloudName && uploadPreset) {
      res.json({
        configured: true,
        mode: "unsigned",
        cloudName,
        uploadPreset,
        folder,
        resourceType,
      });
      return;
    }

    res.json({
      configured: false,
      mode: "unconfigured",
      message:
        "Add CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET (or API_KEY & API_SECRET) in server/.env to enable uploads, or paste an https:// URL directly.",
    });
  });

  return router;
}
