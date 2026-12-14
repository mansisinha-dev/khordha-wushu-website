import { z } from "zod";

export const PHONE_REGEX = /^(\+[1-9]\d{0,2}[\s-]?)?(?:\d[\s-]?){9}\d$/;

export const enquirySchema = z.object({
  topic: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(10).max(16).regex(PHONE_REGEX),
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
