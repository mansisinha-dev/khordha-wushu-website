import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: String, default: "", trim: true, maxlength: 80 },
    actorName: { type: String, required: true, trim: true, maxlength: 80 },
    actorRole: { type: String, default: "Staff", trim: true, maxlength: 80 },
    action: { type: String, required: true, trim: true, maxlength: 60 },
    section: { type: String, required: true, trim: true, maxlength: 80 },
    target: { type: String, default: "", trim: true, maxlength: 140 },
    summary: { type: String, default: "", trim: true, maxlength: 260 },
  },
  { timestamps: true },
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ section: 1, createdAt: -1 });

export const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
