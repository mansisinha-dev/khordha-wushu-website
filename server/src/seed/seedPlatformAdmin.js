import "dotenv/config";
import { pathToFileURL } from "node:url";
import { connectDB } from "../config/db.js";
import { ADMIN_DEFAULT_PERMISSIONS } from "../constants/permissions.js";
import { CmsRecord } from "../models/CmsRecord.js";
import { Role } from "../models/Role.js";
import { User } from "../models/User.js";
import { hashPassword } from "../utils/password.js";

async function createRoleIfMissing(
  RoleModel,
  name,
  description,
  permissions,
  isSystem = false,
) {
  const existing = await RoleModel.findOne({ name });
  if (existing) return existing;
  return RoleModel.create({
    name,
    description,
    permissions,
    isSystem,
    isActive: true,
  });
}

export async function ensureDefaultRolesOnce(
  RoleModel = Role,
  RecordModel = CmsRecord,
) {
  const alreadySeeded = await RecordModel.findOne({
    moduleKey: "__meta_seed_roles",
  });
  if (alreadySeeded) return false;

  await createRoleIfMissing(
    RoleModel,
    "Association Admin",
    "District association administrator with full content, user, and role access.",
    ADMIN_DEFAULT_PERMISSIONS,
    true,
  );
  await createRoleIfMissing(
    RoleModel,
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

  await RecordModel.create({
    moduleKey: "__meta_seed_roles",
    visible: false,
    displayOrder: 0,
    data: { seededAt: new Date().toISOString() },
  });
  return true;
}

export async function ensureDefaultRolesAndPlatformAdmin() {
  await ensureDefaultRolesOnce(Role, CmsRecord);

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
