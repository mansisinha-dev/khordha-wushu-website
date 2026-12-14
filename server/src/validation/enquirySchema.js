import { z } from "zod";

export const enquirySchema = z.object({
  topic: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(6).max(20),
  message: z.string().trim().min(1).max(800),
});

export const faqQuestionSchema = z.object({
  question: z.string().trim().min(1).max(240),
});

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid request data" });
    }
    req.validatedBody = parsed.data;
    return next();
  };
}
