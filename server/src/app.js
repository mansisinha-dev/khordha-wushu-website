import cors from "cors";
import express from "express";
import helmet from "helmet";
import { errorHandler, notFoundHandler } from "./middleware/errorHandlers.js";
import healthRouter from "./routes/health.js";

const app = express();
const allowedOrigin = process.env.CLIENT_URL || false;

app.use(helmet());
app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use("/api/health", healthRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
