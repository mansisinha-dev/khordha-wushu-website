import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.string().trim().default(""),
  PORT: z.coerce.number().int().positive().default(4000),
  TRUST_PROXY: z.string().trim().default(""),
  CLIENT_URL: z.string().trim().default(""),
  MONGODB_URI: z.string().trim().default(""),
  AUTH_SECRET: z.string().default(""),
  SMTP_HOST: z.string().trim().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_SECURE: z.string().optional(),
  SMTP_USER: z.string().trim().default(""),
  SMTP_PASS: z.string().default(""),
  SMTP_FROM: z.string().trim().default(""),
  CLOUDINARY_CLOUD_NAME: z.string().trim().default(""),
  CLOUDINARY_API_KEY: z.string().trim().default(""),
  CLOUDINARY_API_SECRET: z.string().trim().default(""),
  CLOUDINARY_UPLOAD_PRESET: z.string().trim().default(""),
  CLOUDINARY_FOLDER: z.string().trim().default("khurda-wushu"),
  PLATFORM_ADMIN_EMAIL: z.string().trim().default(""),
  PLATFORM_ADMIN_PASSWORD: z.string().default(""),
  PLATFORM_ADMIN_NAME: z.string().trim().default("Platform Admin"),
});

export function parseEnv(source = process.env) {
  const normalized = Object.fromEntries(
    Object.entries(source).map(([k, v]) => [k, v === "" ? undefined : v]),
  );
  const raw = envSchema.parse(normalized);
  const smtpPort = raw.SMTP_PORT;
  const smtpSecure =
    raw.SMTP_SECURE !== undefined
      ? raw.SMTP_SECURE !== "false"
      : smtpPort === 465;

  return {
    nodeEnv: raw.NODE_ENV,
    isProduction: raw.NODE_ENV === "production",
    isTest: raw.NODE_ENV === "test",
    port: raw.PORT,
    trustProxy: raw.TRUST_PROXY === "1" || raw.TRUST_PROXY === "true",
    clientUrl: raw.CLIENT_URL || false,
    mongoUri: raw.MONGODB_URI,
    auth: {
      secret: raw.AUTH_SECRET,
    },
    smtp: {
      host: raw.SMTP_HOST,
      port: smtpPort,
      secure: smtpSecure,
      user: raw.SMTP_USER,
      pass: raw.SMTP_PASS,
      from: raw.SMTP_FROM,
    },
    cloudinary: {
      cloudName: raw.CLOUDINARY_CLOUD_NAME,
      apiKey: raw.CLOUDINARY_API_KEY,
      apiSecret: raw.CLOUDINARY_API_SECRET,
      uploadPreset: raw.CLOUDINARY_UPLOAD_PRESET,
      folder: raw.CLOUDINARY_FOLDER,
    },
    platformAdmin: {
      email: raw.PLATFORM_ADMIN_EMAIL.toLowerCase(),
      password: raw.PLATFORM_ADMIN_PASSWORD,
      name: raw.PLATFORM_ADMIN_NAME,
    },
  };
}

export const config = {
  get nodeEnv() {
    return parseEnv().nodeEnv;
  },
  get isProduction() {
    return parseEnv().isProduction;
  },
  get isTest() {
    return parseEnv().isTest;
  },
  get port() {
    return parseEnv().port;
  },
  get trustProxy() {
    return parseEnv().trustProxy;
  },
  get clientUrl() {
    return parseEnv().clientUrl;
  },
  get mongoUri() {
    return parseEnv().mongoUri;
  },
  get auth() {
    return parseEnv().auth;
  },
  get smtp() {
    return parseEnv().smtp;
  },
  get cloudinary() {
    return parseEnv().cloudinary;
  },
  get platformAdmin() {
    return parseEnv().platformAdmin;
  },
};
