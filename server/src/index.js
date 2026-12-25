import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { ensureInitialCmsContent } from "./seed/seedCmsContent.js";
import { ensureDefaultRolesAndPlatformAdmin } from "./seed/seedPlatformAdmin.js";
import { warnIfSmtpMissing } from "./utils/mailer.js";

const port = process.env.PORT || 4000;
const authSecret = String(process.env.AUTH_SECRET || "");
if (authSecret.length < 32) {
  console.error(
    "Startup refused: AUTH_SECRET in server/.env must be at least 32 characters.",
  );
  process.exit(1);
}

connectDB(process.env.MONGODB_URI)
  .then(async () => {
    try {
      await ensureDefaultRolesAndPlatformAdmin();
      await ensureInitialCmsContent();
    } catch (seedErr) {
      console.warn("Startup seed check skipped:", seedErr.message);
    }
    warnIfSmtpMissing();
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
