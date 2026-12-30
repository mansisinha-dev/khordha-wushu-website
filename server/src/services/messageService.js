import { httpError } from "../utils/httpError.js";
import { safeRecordAudit } from "./auditService.js";

function canPerm(auth, code) {
  return auth?.isPlatformAdmin || (auth?.permissions || []).includes(code);
}

export async function createContactMessage(store, payload) {
  const msg = await store.createMessage({ type: "contact", ...payload });
  return {
    ok: true,
    id: msg.id,
    message:
      "Thank you — your inquiry has been submitted to Khurda District Wushu Association.",
  };
}

export async function createFaqMessage(store, question) {
  const msg = await store.createMessage({ type: "faq", question });
  return {
    ok: true,
    id: msg.id,
    message: "Thank you — your question has been submitted for FAQ review.",
  };
}

export async function listInboxMessages(store, auth) {
  const allowedTypes = [];
  if (canPerm(auth, "contact.messages.view")) allowedTypes.push("contact");
  if (canPerm(auth, "faqs.questions.view")) allowedTypes.push("faq");
  if (allowedTypes.length === 0) {
    throw httpError(
      403,
      "Permission denied (contact.messages.view or faqs.questions.view)",
    );
  }
  return store.listMessages(allowedTypes);
}

export async function deleteInboxMessage(store, auditStore, auth, id) {
  const target = await store.findMessageById(id);
  if (!target) throw httpError(404, "Message not found");
  const reqPerm =
    target.type === "faq" ? "faqs.questions.delete" : "contact.messages.delete";
  if (!canPerm(auth, reqPerm)) {
    throw httpError(403, `Permission denied (${reqPerm})`);
  }
  await store.deleteMessage(id);
  await safeRecordAudit(auditStore, auth, {
    action: "Deleted",
    section: "Visitor Inbox",
    target: target.name || target.email || target.type,
    summary: `Removed ${target.type} submission from Visitor Inbox.`,
  });
}
