import cors from "cors";
import express from "express";
import healthRouter from "./routes/health.js";

const app = express();
const allowedOrigin = process.env.CLIENT_URL || false;

app.use(cors({ origin: allowedOrigin }));
app.use(express.json({ limit: "100kb" }));
app.use("/api/health", healthRouter);

export default app;
