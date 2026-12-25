import mongoose from "mongoose";
import { withDbReady } from "../config/db.js";
import { Role } from "../models/Role.js";
import { User } from "../models/User.js";

function toIdString(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  if (val._id) return String(val._id);
  return String(val);
}

function serializeRole(doc, userCount = 0) {
  return {
    id: toIdString(doc._id || doc.id),
    name: doc.name,
    description: doc.description || "",
    permissions: Array.isArray(doc.permissions) ? [...doc.permissions] : [],
    isActive: doc.isActive !== false,
    isSystem: Boolean(doc.isSystem),
    userCount,
  };
}

function serializeUser(doc, rolesList = []) {
  const roleMap = new Map(rolesList.map((r) => [r.id, r]));
  const rawRoles = Array.isArray(doc.roles) ? doc.roles : [];
  const roles = rawRoles
    .map((r) => {
      if (r && typeof r === "object" && r.name) return serializeRole(r);
      return roleMap.get(toIdString(r));
    })
    .filter(Boolean);

  return {
    id: toIdString(doc._id || doc.id),
    name: doc.name,
    email: doc.email,
    isActive: doc.isActive !== false,
    isPlatformAdmin: Boolean(doc.isPlatformAdmin),
    mustChangePassword: Boolean(doc.mustChangePassword),
    resetRequestedAt: doc.resetRequestedAt || null,
    roles,
  };
}

export function createMongooseAuthStore() {
  return withDbReady({
    async findUserByEmail(email) {
      return User.findOne({ email: email.toLowerCase().trim() })
        .populate("roles")
        .lean();
    },
    async findUserById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      return User.findById(id).populate("roles").lean();
    },
    async listUsers() {
      const users = await User.find({})
        .populate("roles")
        .sort({ isPlatformAdmin: -1, createdAt: 1 })
        .lean();
      return users.map((u) => serializeUser(u));
    },
    async createUser(data) {
      const created = await User.create({
        name: data.name,
        email: data.email.toLowerCase().trim(),
        passwordHash: data.passwordHash,
        roles: data.roleIds || [],
        isPlatformAdmin: Boolean(data.isPlatformAdmin),
        mustChangePassword: Boolean(data.mustChangePassword),
        sessionVersion: 1,
        isActive: true,
      });
      const populated = await User.findById(created._id)
        .populate("roles")
        .lean();
      return serializeUser(populated);
    },
    async updateUser(id, patch) {
      if (!mongoose.isValidObjectId(id)) return null;
      const update = {};
      if (patch.name !== undefined) update.name = patch.name;
      if (patch.email !== undefined)
        update.email = patch.email.toLowerCase().trim();
      if (patch.passwordHash !== undefined) {
        update.passwordHash = patch.passwordHash;
        update.resetRequestedAt = null;
        update.resetOtpHash = null;
        update.resetOtpExpiresAt = null;
        update.resetOtpAttempts = 0;
      }
      if (patch.roleIds !== undefined) update.roles = patch.roleIds;
      if (patch.isActive !== undefined) update.isActive = patch.isActive;
      if (patch.mustChangePassword !== undefined)
        update.mustChangePassword = patch.mustChangePassword;
      if (patch.bumpSessionVersion) {
        const cur = await User.findById(id).select("sessionVersion").lean();
        update.sessionVersion = (cur?.sessionVersion ?? 1) + 1;
      } else if (patch.sessionVersion !== undefined) {
        update.sessionVersion = patch.sessionVersion;
      }
      if (patch.resetRequestedAt !== undefined)
        update.resetRequestedAt = patch.resetRequestedAt;
      if (patch.resetOtpHash !== undefined)
        update.resetOtpHash = patch.resetOtpHash;
      if (patch.resetOtpExpiresAt !== undefined)
        update.resetOtpExpiresAt = patch.resetOtpExpiresAt;
      if (patch.resetOtpAttempts !== undefined)
        update.resetOtpAttempts = patch.resetOtpAttempts;
      if (patch.pendingEmail !== undefined)
        update.pendingEmail = patch.pendingEmail;
      if (patch.pendingEmailOtpHash !== undefined)
        update.pendingEmailOtpHash = patch.pendingEmailOtpHash;
      if (patch.pendingEmailOtpExpiresAt !== undefined)
        update.pendingEmailOtpExpiresAt = patch.pendingEmailOtpExpiresAt;
      if (patch.pendingEmailOtpAttempts !== undefined)
        update.pendingEmailOtpAttempts = patch.pendingEmailOtpAttempts;

      const updated = await User.findByIdAndUpdate(id, update, {
        returnDocument: "after",
        runValidators: true,
      })
        .populate("roles")
        .lean();
      return updated ? serializeUser(updated) : null;
    },
    async deleteUser(id) {
      if (!mongoose.isValidObjectId(id)) return false;
      const deleted = await User.findByIdAndDelete(id);
      return Boolean(deleted);
    },
    async consumeOtpAttempt(id, kind, maxAttempts = 5) {
      if (!mongoose.isValidObjectId(id)) return null;
      const isReset = kind === "reset";
      const hashField = isReset ? "resetOtpHash" : "pendingEmailOtpHash";
      const expField = isReset
        ? "resetOtpExpiresAt"
        : "pendingEmailOtpExpiresAt";
      const attField = isReset ? "resetOtpAttempts" : "pendingEmailOtpAttempts";
      return User.findOneAndUpdate(
        {
          _id: id,
          isActive: { $ne: false },
          [hashField]: { $ne: null },
          [expField]: { $gt: new Date() },
          [attField]: { $lt: maxAttempts },
        },
        { $inc: { [attField]: 1 } },
        { returnDocument: "after" },
      ).lean();
    },
    async countPlatformAdmins() {
      return User.countDocuments({ isPlatformAdmin: true, isActive: true });
    },
    async findRoleById(id) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await Role.findById(id).lean();
      if (!doc) return null;
      const userCount = await User.countDocuments({ roles: doc._id });
      return serializeRole(doc, userCount);
    },
    async findRolesByIds(ids) {
      const validIds = (ids || []).filter((x) => mongoose.isValidObjectId(x));
      if (validIds.length === 0) return [];
      const docs = await Role.find({ _id: { $in: validIds } }).lean();
      return docs.map((d) => serializeRole(d));
    },
    async findRoleByName(name) {
      const doc = await Role.findOne({ name }).lean();
      return doc ? serializeRole(doc) : null;
    },
    async listRoles() {
      const [roles, counts] = await Promise.all([
        Role.find({}).sort({ isSystem: -1, createdAt: 1 }).lean(),
        User.aggregate([
          { $unwind: "$roles" },
          { $group: { _id: "$roles", count: { $sum: 1 } } },
        ]),
      ]);
      const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
      return roles.map((r) =>
        serializeRole(r, countMap.get(String(r._id)) || 0),
      );
    },
    async createRole(data) {
      const created = await Role.create({
        name: data.name,
        description: data.description || "",
        permissions: Array.from(new Set(data.permissions || [])),
        isSystem: Boolean(data.isSystem),
        isActive: true,
      });
      return serializeRole(created.toObject(), 0);
    },
    async updateRole(id, patch) {
      if (!mongoose.isValidObjectId(id)) return null;
      const update = {};
      if (patch.name !== undefined) update.name = patch.name;
      if (patch.description !== undefined)
        update.description = patch.description;
      if (patch.permissions !== undefined)
        update.permissions = Array.from(new Set(patch.permissions));
      if (patch.isActive !== undefined) update.isActive = patch.isActive;

      const updated = await Role.findByIdAndUpdate(id, update, {
        returnDocument: "after",
        runValidators: true,
      }).lean();
      if (!updated) return null;
      const userCount = await User.countDocuments({ roles: updated._id });
      return serializeRole(updated, userCount);
    },
    async deleteRole(id) {
      if (!mongoose.isValidObjectId(id)) return false;
      const deleted = await Role.findByIdAndDelete(id);
      return Boolean(deleted);
    },
    serializeUser,
    serializeRole,
  });
}
