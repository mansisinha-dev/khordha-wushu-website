import { createUploadSignature } from "../services/mediaService.js";

export function createMediaController() {
  return {
    createSignature(req, res) {
      return res.json(createUploadSignature(req.auth, req.body?.resourceType));
    },
  };
}
