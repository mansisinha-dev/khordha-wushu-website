import { config } from "../config/env.js";
import { SESSION_TTL_MS } from "./token.js";

export function buildCookieOptions(maxAge = SESSION_TTL_MS) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    path: "/",
    maxAge,
  };
}
