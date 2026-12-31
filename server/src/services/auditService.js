import { assertDbReady } from "../config/db.js";
import { AuditLog } from "../models/AuditLog.js";
import { logger } from "../utils/logger.js";

function serializeAudit(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    actorId: doc.actorId || "",
    actorName: doc.actorName || "System",
    actorRole: doc.actorRole || "Staff",
    action: doc.action || "",
    section: doc.section || "",
    target: doc.target || "",
    summary: doc.summary || "",
    createdAt: doc.createdAt || new Date(),
  };
}

export function createMongooseAuditStore() {
  return {
    async record(entry) {
      assertDbReady();
      const created = await AuditLog.create({
        actorId: String(entry.actorId || "").slice(0, 80),
        actorName: String(entry.actorName || "Admin").slice(0, 80),
        actorRole: String(entry.actorRole || "Staff").slice(0, 80),
        action: String(entry.action || "Updated").slice(0, 60),
        section: String(entry.section || "Website").slice(0, 80),
        target: String(entry.target || "").slice(0, 140),
        summary: String(entry.summary || "").slice(0, 260),
      });
      return serializeAudit(created.toObject());
    },
    async list({ section = "", search = "", limit = 100 } = {}) {
      assertDbReady();
      const query = {};
      if (section && section !== "all") query.section = section;
      const capped = Math.min(Math.max(Number(limit) || 100, 1), 200);
      const docs = await AuditLog.find(query)
        .sort({ createdAt: -1 })
        .limit(capped)
        .lean();
      const q = String(search || "")
        .trim()
        .toLowerCase();
      return docs
        .map(serializeAudit)
        .filter(
          (row) =>
            !q ||
            `${row.actorName} ${row.actorRole} ${row.action} ${row.section} ${row.target} ${row.summary}`
              .toLowerCase()
              .includes(q),
        );
    },
  };
}

export async function safeRecordAudit(auditStore, auth, entry) {
  if (!auditStore?.record) return;
  try {
    const actorRole = auth?.isPlatformAdmin
      ? "Platform Admin"
      : auth?.roles?.[0]?.name || "Staff";
    await auditStore.record({
      actorId: auth?.id || "",
      actorName: auth?.name || entry.actorName || "System",
      actorRole: entry.actorRole || actorRole,
      ...entry,
    });
  } catch (err) {
    logger.warn("Audit log skipped:", err.message);
  }
}
