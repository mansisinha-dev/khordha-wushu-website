import { ALL_PERMISSION_CODES } from "../constants/permissions.js";
import {
  parseCookieHeader,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "../utils/token.js";

export function resolveEffectivePermissions(user) {
  if (!user || user.isActive === false) return [];
  if (user.isPlatformAdmin) return [...ALL_PERMISSION_CODES];

  const perms = new Set();
  for (const role of user.roles || []) {
    if (role && role.isActive !== false && Array.isArray(role.permissions)) {
      for (const code of role.permissions) perms.add(code);
    }
  }
  return Array.from(perms);
}

export function createAuthMiddleware(store) {
  async function requireAuth(req, res, next) {
    try {
      const cookies = parseCookieHeader(req.headers.cookie);
      const token = cookies[SESSION_COOKIE_NAME];
      const decoded = verifySessionToken(token);
      if (!decoded) {
        return res.status(401).json({ error: "Authentication required" });
      }
      const rawUser = await store.findUserById(decoded.sub);
      if (!rawUser) {
        return res.status(401).json({ error: "Session is invalid" });
      }
      if (rawUser.isActive === false) {
        return res.status(403).json({ error: "Account is turned off" });
      }
      const tokenVersion = typeof decoded.sv === "number" ? decoded.sv : 0;
      const userVersion =
        typeof rawUser.sessionVersion === "number" ? rawUser.sessionVersion : 1;
      if (tokenVersion !== userVersion) {
        return res.status(401).json({
          error: "Session has ended. Please sign in again.",
        });
      }
      const fullPath = `${req.baseUrl}${req.path}`.replace(/\/+$/, "") || "/";
      const allowedWhenTemp =
        (req.method === "GET" && fullPath === "/api/auth/me") ||
        (req.method === "PATCH" && fullPath === "/api/auth/password") ||
        (req.method === "POST" && fullPath === "/api/auth/logout");
      if (rawUser.mustChangePassword && !allowedWhenTemp) {
        return res.status(403).json({
          error: "Please set your own password first",
        });
      }

      const serialized = store.serializeUser(rawUser);
      const permissions = resolveEffectivePermissions(rawUser);
      req.auth = {
        ...serialized,
        permissions,
      };
      return next();
    } catch (err) {
      return next(err);
    }
  }

  function requirePermission(code) {
    return (req, res, next) => {
      if (!req.auth) {
        return res.status(401).json({ error: "Authentication required" });
      }
      if (!req.auth.isPlatformAdmin && !req.auth.permissions.includes(code)) {
        return res.status(403).json({ error: `Permission denied (${code})` });
      }
      return next();
    };
  }

  return { requireAuth, requirePermission };
}
