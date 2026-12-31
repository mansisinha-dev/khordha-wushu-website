import nodemailer from "nodemailer";
import { config } from "../config/env.js";
import { logger } from "./logger.js";

function isSmtpConfigured() {
  const { user, pass } = config.smtp;
  return Boolean(user && pass);
}

export function warnIfSmtpMissing() {
  if (!isSmtpConfigured()) {
    logger.warn(
      "Warning: SMTP_USER and SMTP_PASS are not configured in server/.env — password reset and email verification OTP codes cannot be delivered by email.",
    );
    return true;
  }
  return false;
}

export async function sendOtpEmail({ to, purpose, otp, userName = "Admin" }) {
  const safeName = String(userName || "Admin").replace(/[<>\r\n]/g, "");
  const isReset = purpose === "reset";
  const subject = isReset
    ? "Khurda Wushu Admin — Password Reset OTP"
    : "Khurda Wushu Admin — Verify New Email OTP";
  const actionText = isReset
    ? "reset your admin portal password"
    : "verify your updated email address";

  if (!isSmtpConfigured()) {
    if (!config.isProduction && !config.isTest) {
      logger.info(
        `[DEV OTP] SMTP not configured in server/.env. Purpose=${purpose}, To=${to}, Code=${otp}`,
      );
    }
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const smtp = config.smtp;
  const user = smtp.user;
  const pass = smtp.pass.replace(/\s+/g, "");

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user, pass },
  });

  const from = smtp.from || `Khurda District Wushu <${user}>`;

  try {
    await transporter.sendMail({
      from,
      to,
      subject,
      text: `Hello ${safeName},\n\nUse this 6-digit verification code to ${actionText}: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, ignore this message.\n\n— Khurda District Wushu Association`,
      html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:20px;border:1px solid #e5e7eb;border-radius:10px;">
        <h2 style="margin:0 0 12px;color:#b91c1c;">Khurda District Wushu Association</h2>
        <p>Hello <strong>${safeName}</strong>,</p>
        <p>Use this 6-digit code to ${actionText}:</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;padding:12px 18px;background:#f3f4f6;border-radius:8px;display:inline-block;margin:8px 0;">${otp}</div>
        <p style="color:#6b7280;font-size:13px;">This code is valid for 10 minutes. Never share it with anyone.</p>
      </div>`,
    });
    return { sent: true };
  } catch (err) {
    logger.error("SMTP email delivery failed:", err.message);
    return { sent: false, reason: "SMTP_SEND_FAILED" };
  }
}
