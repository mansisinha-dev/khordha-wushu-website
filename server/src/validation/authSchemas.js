import { z } from "zod";
import { ALL_PERMISSION_CODES } from "../constants/permissions.js";

const VALID_PERMS = new Set(ALL_PERMISSION_CODES);
const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;

const permissionListSchema = z
  .array(z.string().trim())
  .refine((arr) => arr.every((p) => VALID_PERMS.has(p)), {
    message: "Contains unknown permission code",
  });

const OTP_REGEX = /^\d{6}$/;

export const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(72),
  rememberMe: z.boolean().optional().default(false),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(120),
});

export const resetPasswordOtpSchema = z.object({
  email: z.string().trim().email().max(120),
  otp: z.string().trim().regex(OTP_REGEX, "Enter the 6-digit OTP code"),
  newPassword: z.string().regex(STRONG_PASSWORD_REGEX),
});

export const requestEmailOtpSchema = z.object({
  newEmail: z.string().trim().email().max(120),
});

export const verifyEmailOtpSchema = z.object({
  newEmail: z.string().trim().email().max(120),
  otp: z.string().trim().regex(OTP_REGEX, "Enter the 6-digit OTP code"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(72),
  newPassword: z.string().regex(STRONG_PASSWORD_REGEX),
});

export const createRoleSchema = z.object({
  name: z.string().trim().min(2).max(50),
  description: z.string().trim().max(160).optional().default(""),
  permissions: permissionListSchema.default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2).max(50).optional(),
  description: z.string().trim().max(160).optional(),
  permissions: permissionListSchema.optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().regex(STRONG_PASSWORD_REGEX),
  roleIds: z.array(z.string().trim().min(1)).default([]),
  isPlatformAdmin: z.boolean().optional().default(false),
  mustChangePassword: z.boolean().optional().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().max(120).optional(),
  password: z.string().regex(STRONG_PASSWORD_REGEX).optional(),
  roleIds: z.array(z.string().trim().min(1)).optional(),
  mustChangePassword: z.boolean().optional(),
});
