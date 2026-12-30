import express from "express";
import { createMediaController } from "../controllers/mediaController.js";

export function createMediaRouter(middleware) {
  const router = express.Router();
  const controller = createMediaController();

  router.post("/signature", middleware.requireAuth, controller.createSignature);

  return router;
}
