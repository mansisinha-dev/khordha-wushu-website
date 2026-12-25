import nodemailer from "nodemailer";

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim(),
  );
}

export function warnIfSmtpMissing() {
  if (!isSmtpConfigured()) {
    console.warn(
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
    if (
      process.env.NODE_ENV !== "production" &&
      process.env.NODE_ENV !== "test"
    ) {
      console.info(
        `[DEV OTP] SMTP not configured in server/.env. Purpose=${purpose}, To=${to}, Code=${otp}`,
      );
    }
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE !== "false"
      : port === 465;
  const user = process.env.SMTP_USER.trim();
  const pass = process.env.SMTP_PASS.replace(/\s+/g, "");

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const from =
    process.env.SMTP_FROM?.trim() || `Khurda District Wushu <${user}>`;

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
    console.error("SMTP email delivery failed:", err.message);
    return { sent: false, reason: "SMTP_SEND_FAILED" };
  }
}
