import { config } from "../config/env.js";

function withPrefix(level, args) {
  if (typeof args[0] === "string") {
    return [`[${level}] ${args[0]}`, ...args.slice(1)];
  }
  return [`[${level}]`, ...args];
}

export const logger = {
  info(...args) {
    console.info(...withPrefix("INFO", args));
  },
  warn(...args) {
    console.warn(...withPrefix("WARN", args));
  },
  error(...args) {
    console.error(...withPrefix("ERROR", args));
  },
};

export function requestLogger(req, res, next) {
  if (
    config.isTest ||
    process.env.NODE_ENV === "test" ||
    Boolean(process.env.NODE_TEST_CONTEXT)
  ) {
    return next();
  }
  const startedAt = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - startedAt;
    logger.info(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  return next();
}
