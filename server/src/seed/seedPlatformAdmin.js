import "dotenv/config";
import { pathToFileURL } from "node:url";
import { connectDB } from "../config/db.js";
import { ADMIN_DEFAULT_PERMISSIONS } from "../constants/permissions.js";
import { Role } from "../models/Role.js";
import { User } from "../models/User.js";
import { hashPassword } from "../utils/password.js";

async function ensureRole(name, description, permissions, isSystem = false) {
  const existing = await Role.findOne({ name });
  if (existing) {
    const cur = JSON.stringify(existing.permissions || []);
    const next = JSON.stringify(permissions);
    if (cur !== next) {
      existing.permissions = permissions;
      await existing.save();
    }
    return existing;
  }
  return Role.create({
    name,
    description,
    permissions,
    isSystem,
    isActive: true,
  });
}

export async function ensureDefaultRolesAndPlatformAdmin() {
  await ensureRole(
    "Association Admin",
    "District association administrator with full content, user, and role access.",
    ADMIN_DEFAULT_PERMISSIONS,
    true,
  );
  await ensureRole(
    "Media Volunteer",
    "Can view gallery albums and upload or edit event photos.",
    [
      "gallery.albums.view",
      "gallery.photos.view",
      "gallery.photos.create",
      "gallery.photos.edit",
    ],
    false,
  );

  const email = process.env.PLATFORM_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.PLATFORM_ADMIN_PASSWORD;
  const name = process.env.PLATFORM_ADMIN_NAME?.trim() || "Platform Admin";

  if (!email || !password) {
    return { seededAdmin: false, reason: "Missing PLATFORM_ADMIN_* env vars" };
  }

  const existingPlatformAdmin = await User.findOne({ isPlatformAdmin: true });
  if (existingPlatformAdmin) {
    if (process.argv.includes("--reset")) {
      existingPlatformAdmin.passwordHash = await hashPassword(password);
      existingPlatformAdmin.mustChangePassword = false;
      existingPlatformAdmin.isActive = true;
      existingPlatformAdmin.resetRequestedAt = null;
      existingPlatformAdmin.resetOtpHash = null;
      existingPlatformAdmin.resetOtpExpiresAt = null;
      await existingPlatformAdmin.save();
      return { resetAdmin: true, email: existingPlatformAdmin.email };
    }
    return { seededAdmin: false, reason: "Platform Admin already exists" };
  }

  const passwordHash = await hashPassword(password);
  const created = await User.create({
    name,
    email,
    passwordHash,
    roles: [],
    isActive: true,
    isPlatformAdmin: true,
    mustChangePassword: false,
  });
  return { seededAdmin: true, email: created.email };
}

const isCli =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  connectDB(process.env.MONGODB_URI)
    .then(async () => {
      const result = await ensureDefaultRolesAndPlatformAdmin();
      console.log("Seed result:", result);
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err.message);
      process.exit(1);
    });
}
