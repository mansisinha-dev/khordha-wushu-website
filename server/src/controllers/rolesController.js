import {
  createRoleRecord,
  deleteRoleRecord,
  listRolesWithCatalog,
  toggleRoleRecord,
  updateRoleRecord,
} from "../services/roleService.js";

export function createRolesController(store, auditStore) {
  return {
    async list(_req, res) {
      return res.json(await listRolesWithCatalog(store));
    },
    async create(req, res) {
      const role = await createRoleRecord(
        store,
        auditStore,
        req.auth,
        req.validatedBody,
      );
      return res.status(201).json({ role });
    },
    async update(req, res) {
      const role = await updateRoleRecord(
        store,
        auditStore,
        req.auth,
        req.params.id,
        req.validatedBody,
      );
      return res.json({ role });
    },
    async toggle(req, res) {
      const role = await toggleRoleRecord(
        store,
        auditStore,
        req.auth,
        req.params.id,
      );
      return res.json({ role });
    },
    async remove(req, res) {
      await deleteRoleRecord(store, auditStore, req.auth, req.params.id);
      return res.json({ ok: true });
    },
  };
}
