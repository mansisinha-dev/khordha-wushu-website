import cors from "cors";
import express from "express";
import helmet from "helmet";
import { createAuthMiddleware } from "./middleware/auth.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandlers.js";
import { createAuthRouter } from "./routes/auth.js";
import healthRouter from "./routes/health.js";
import { createRolesRouter } from "./routes/roles.js";
import { createUsersRouter } from "./routes/users.js";
import { createMongooseAuthStore } from "./services/authStore.js";

export function createApp(options = {}) {
  const app = express();
  const allowedOrigin = process.env.CLIENT_URL || false;
  const store = options.store || createMongooseAuthStore();
  const middleware = createAuthMiddleware(store);

  app.use(helmet());
  app.use(cors({ origin: allowedOrigin, credentials: true }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/auth", createAuthRouter(store, middleware, options));
  app.use("/api/roles", createRolesRouter(store, middleware));
  app.use("/api/users", createUsersRouter(store, middleware));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

const app = createApp();
export default app;
