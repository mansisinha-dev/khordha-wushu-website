import {
  createUserAccount,
  deleteUserAccount,
  listManageableUsers,
  toggleUserAccount,
  updateUserAccount,
} from "../services/userService.js";

export function createUsersController(store, auditStore) {
  return {
    async list(req, res) {
      const users = await listManageableUsers(store, req.auth);
      return res.json({ users });
    },
    async create(req, res) {
      const user = await createUserAccount(
        store,
        auditStore,
        req.auth,
        req.validatedBody,
      );
      return res.status(201).json({ user });
    },
    async update(req, res) {
      const user = await updateUserAccount(
        store,
        auditStore,
        req.auth,
        req.params.id,
        req.validatedBody,
      );
      return res.json({ user });
    },
    async toggle(req, res) {
      const user = await toggleUserAccount(
        store,
        auditStore,
        req.auth,
        req.params.id,
      );
      return res.json({ user });
    },
    async remove(req, res) {
      await deleteUserAccount(store, auditStore, req.auth, req.params.id);
      return res.json({ ok: true });
    },
  };
}
