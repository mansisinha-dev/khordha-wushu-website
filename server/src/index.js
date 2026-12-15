import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { ensureDefaultRolesAndPlatformAdmin } from "./seed/seedPlatformAdmin.js";

const port = process.env.PORT || 4000;

connectDB(process.env.MONGODB_URI)
  .then(async () => {
    try {
      await ensureDefaultRolesAndPlatformAdmin();
    } catch (seedErr) {
      console.warn("Admin seed check skipped:", seedErr.message);
    }
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
