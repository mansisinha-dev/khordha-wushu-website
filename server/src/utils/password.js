import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LEN = 64;

export async function hashPassword(plainText) {
  if (typeof plainText !== "string" || plainText.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  const salt = randomBytes(16).toString("hex");
  const derived = await scryptAsync(plainText, salt, KEY_LEN);
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(plainText, storedHash) {
  if (
    typeof plainText !== "string" ||
    typeof storedHash !== "string" ||
    !storedHash.includes(":")
  ) {
    return false;
  }
  const [salt, hexKey] = storedHash.split(":");
  if (!salt || !hexKey) return false;
  try {
    const keyBuf = Buffer.from(hexKey, "hex");
    const derived = await scryptAsync(plainText, salt, keyBuf.length);
    return keyBuf.length === derived.length && timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}
