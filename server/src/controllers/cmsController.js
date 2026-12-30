import {
  deleteModuleContent,
  getModuleContent,
  listPublicContent,
  saveModuleContent,
  toggleModuleContent,
  updateModuleContent,
} from "../services/cmsService.js";

export function createCmsController(store, auditStore) {
  return {
    async listPublic(_req, res) {
      res.setHeader("Cache-Control", "no-store");
      return res.json({ data: await listPublicContent(store) });
    },
    async listModule(req, res) {
      const data = await getModuleContent(
        store,
        req.params.module,
        req.cmsModule,
      );
      return res.json(data);
    },
    async saveModuleItem(req, res) {
      const result = await saveModuleContent(
        store,
        auditStore,
        req.auth,
        req.params.module,
        req.cmsModule,
        req.body,
      );
      return res.status(result.status).json({ item: result.item });
    },
    async updateModuleItem(req, res) {
      const item = await updateModuleContent(
        store,
        auditStore,
        req.auth,
        req.params.module,
        req.cmsModule,
        req.params.id,
        req.body,
      );
      return res.json({ item });
    },
    async toggleModuleItem(req, res) {
      const item = await toggleModuleContent(
        store,
        auditStore,
        req.auth,
        req.params.module,
        req.cmsModule,
        req.params.id,
      );
      return res.json({ item });
    },
    async removeModuleItem(req, res) {
      await deleteModuleContent(
        store,
        auditStore,
        req.auth,
        req.params.module,
        req.cmsModule,
        req.params.id,
      );
      return res.json({ ok: true });
    },
  };
}
