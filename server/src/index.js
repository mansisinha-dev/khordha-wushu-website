import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { config } from "./config/env.js";
import { ensureInitialCmsContent } from "./seed/seedCmsContent.js";
import { ensureDefaultRolesAndPlatformAdmin } from "./seed/seedPlatformAdmin.js";
import { logger } from "./utils/logger.js";
import { warnIfSmtpMissing } from "./utils/mailer.js";

if (config.auth.secret.length < 32) {
  logger.error(
    "Startup refused: AUTH_SECRET in server/.env must be at least 32 characters.",
  );
  process.exit(1);
}

connectDB(config.mongoUri)
  .then(async () => {
    try {
      await ensureDefaultRolesAndPlatformAdmin();
      await ensureInitialCmsContent();
    } catch (seedErr) {
      logger.warn("Startup seed check skipped:", seedErr.message);
    }
    warnIfSmtpMissing();
    app.listen(config.port, () => {
      logger.info(`Server running on http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    logger.error("Database connection failed:", err.message);
    process.exit(1);
  });
