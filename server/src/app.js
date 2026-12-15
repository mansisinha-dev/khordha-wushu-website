import cors from "cors";
import express from "express";
import helmet from "helmet";
import { createAuthMiddleware } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandlers.js";
import { createAuthRouter } from "./routes/auth.js";
import { createCmsRouter } from "./routes/cms.js";
import healthRouter from "./routes/health.js";
import { createMediaRouter } from "./routes/media.js";
import { createMessagesRouter } from "./routes/messages.js";
import { createRolesRouter } from "./routes/roles.js";
import { createUsersRouter } from "./routes/users.js";
import { createMongooseAuthStore } from "./services/authStore.js";
import { createMongooseCmsStore } from "./services/cmsStore.js";

export function createApp(options = {}) {
  const app = express();
  const allowedOrigin = process.env.CLIENT_URL || false;
  const authStore = options.store || createMongooseAuthStore();
  const cmsStore = options.cmsStore || createMongooseCmsStore();
  const middleware = createAuthMiddleware(authStore);

  app.use(helmet());
  app.use(cors({ origin: allowedOrigin, credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/auth", createAuthRouter(authStore, middleware, options));
  app.use("/api/roles", createRolesRouter(authStore, middleware));
  app.use("/api/users", createUsersRouter(authStore, middleware));
  app.use("/api/cms", createCmsRouter(cmsStore, middleware));
  app.use("/api/media", createMediaRouter(middleware));
  app.use("/api/messages", createMessagesRouter(cmsStore, middleware, options));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

const app = createApp();
export default app;
