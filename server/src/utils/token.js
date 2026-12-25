import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE_NAME = "kdwa_session";
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function getSecret() {
  const configured = process.env.AUTH_SECRET;
  if (configured && configured.length >= 16) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be set");
  }
  return "dev-khurda-wushu-session-secret";
}

function encodeBase64Url(input) {
  return Buffer.from(input).toString("base64url");
}

function decodeBase64Url(input) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(payloadB64) {
  return createHmac("sha256", getSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(
  userId,
  ttlMs = SESSION_TTL_MS,
  sessionVersion = 1,
) {
  const payload = {
    sub: String(userId),
    sv: sessionVersion,
    exp: Date.now() + ttlMs,
  };
  const body = encodeBase64Url(JSON.stringify(payload));
  const sig = sign(body);
  return `${body}.${sig}`;
}

export function verifySessionToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expected = sign(body);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(decodeBase64Url(body));
    if (
      !parsed?.sub ||
      typeof parsed.exp !== "number" ||
      typeof parsed.sv !== "number"
    )
      return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function parseCookieHeader(cookieHeader) {
  if (typeof cookieHeader !== "string" || !cookieHeader) return {};
  const result = {};
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}
