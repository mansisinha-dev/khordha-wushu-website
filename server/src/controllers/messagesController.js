import {
  createContactMessage,
  createFaqMessage,
  deleteInboxMessage,
  listInboxMessages,
} from "../services/messageService.js";

export function createMessagesController(store, auditStore) {
  return {
    async submitContact(req, res) {
      return res
        .status(201)
        .json(await createContactMessage(store, req.validatedBody));
    },
    async submitFaq(req, res) {
      return res
        .status(201)
        .json(await createFaqMessage(store, req.validatedBody.question));
    },
    async list(req, res) {
      return res.json({
        messages: await listInboxMessages(store, req.auth),
      });
    },
    async remove(req, res) {
      await deleteInboxMessage(store, auditStore, req.auth, req.params.id);
      return res.json({ ok: true });
    },
  };
}
