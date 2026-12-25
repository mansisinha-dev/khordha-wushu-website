import mongoose from "mongoose";

const visitorMessageSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      enum: ["contact", "faq"],
      index: true,
    },
    topic: { type: String, default: "", trim: true, maxlength: 80 },
    name: { type: String, default: "", trim: true, maxlength: 80 },
    email: { type: String, default: "", trim: true, maxlength: 120 },
    phone: { type: String, default: "", trim: true, maxlength: 16 },
    message: { type: String, default: "", trim: true, maxlength: 800 },
    question: { type: String, default: "", trim: true, maxlength: 240 },
  },
  { timestamps: true },
);

const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;
visitorMessageSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: ONE_YEAR_SECONDS },
);

export const VisitorMessage =
  mongoose.models.VisitorMessage ||
  mongoose.model("VisitorMessage", visitorMessageSchema);
