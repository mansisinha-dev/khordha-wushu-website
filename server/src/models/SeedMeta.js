import mongoose from "mongoose";

const seedMetaSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const SeedMeta = mongoose.model("SeedMeta", seedMetaSchema);
