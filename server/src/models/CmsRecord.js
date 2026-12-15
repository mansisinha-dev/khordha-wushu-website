import mongoose from "mongoose";

const cmsRecordSchema = new mongoose.Schema(
  {
    moduleKey: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      default: {},
    },
    visible: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 1,
    },
  },
  { timestamps: true },
);

cmsRecordSchema.index({ moduleKey: 1, displayOrder: 1 });

export const CmsRecord =
  mongoose.models.CmsRecord || mongoose.model("CmsRecord", cmsRecordSchema);
