import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { useAsyncData } from "../../hooks/useAsyncData";
import {
  deleteVisitorMessage,
  listVisitorMessages,
} from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import Modal from "../layout/Modal";

export default function AdminInboxPanel({ currentUser }) {
  const fetchInbox = useCallback(
    () => listVisitorMessages().then((res) => res.messages || []),
    [],
  );
  const {
    data: messages,
    loading,
    error,
    retry: reload,
  } = useAsyncData(fetchInbox, []);
  const [selected, setSelected] = useState(null);
  const [actionErr, setActionErr] = useState("");

  const canDelete = (msg) => {
    const code =
      msg.type === "faq" ? "faqs.questions.delete" : "contact.messages.delete";
    return (
      currentUser.isPlatformAdmin ||
      (currentUser.permissions || []).includes(code)
    );
  };

  const handleDelete = async (msg) => {
    if (!window.confirm("Delete this visitor message? This can't be undone.")) {
      return;
    }
    setActionErr("");
    try {
      await deleteVisitorMessage(msg.id);
      if (selected?.id === msg.id) setSelected(null);
      toast.success("Submission deleted");
      reload();
    } catch (err) {
      setActionErr(err.message || "Unable to delete message");
      toast.error(err.message || "Unable to delete message");
    }
  };

  return (
    <div className="panel">
      <span className="eyebrow">Sent by Visitors</span>
      <h2 className="mb-xs">Visitor Inquiries &amp; FAQ Questions</h2>
      <p className="text-sm text-muted mb-md">
        View and delete submissions only — admins never edit what a visitor
        wrote.
      </p>

      {actionErr && (
        <div className="admin-alert mb-md" role="alert">
          {actionErr}
        </div>
      )}

      {loading || error ? (
        <AsyncState loading={loading} error={error} onRetry={reload} />
      ) : messages.length === 0 ? (
        <p className="text-sm text-muted">No visitor submissions yet.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="medal-table admin-nowrap-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Form</th>
                <th>Sender / Topic</th>
                <th>Summary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <tr key={msg.id}>
                  <td className="text-xs text-muted">
                    {msg.createdAt
                      ? new Date(msg.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td>
                    <span
                      className={`pill ${msg.type === "faq" ? "pill--gold" : "pill--crimson"}`}
                    >
                      {msg.type === "faq" ? "FAQ Question" : "Contact Inquiry"}
                    </span>
                  </td>
                  <td>
                    {msg.type === "faq" ? (
                      "Visitor Question"
                    ) : (
                      <>
                        <div className="fw-bold">{msg.name}</div>
                        <div className="text-xs text-muted">
                          {msg.topic} · {msg.email}
                        </div>
                      </>
                    )}
                  </td>
                  <td className="text-sm">
                    {msg.type === "faq" ? msg.question : msg.message}
                  </td>
                  <td>
                    <div className="admin-actions-row">
                      <button
                        type="button"
                        className="btn btn--sm btn--outline"
                        onClick={() => setSelected(msg)}
                      >
                        <Icon name="eye" size={13} /> Read
                      </button>
                      {canDelete(msg) && (
                        <button
                          type="button"
                          className="btn btn--sm btn--outline"
                          onClick={() => handleDelete(msg)}
                        >
                          <Icon name="trash" size={13} /> Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        eyebrow={selected?.type === "faq" ? "FAQ Submission" : selected?.topic}
        title={
          selected?.type === "faq"
            ? "Visitor Question"
            : selected?.name || "Visitor Inquiry"
        }
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="form-stack">
            {selected.type === "contact" && (
              <>
                <p className="text-sm">
                  <strong>Email:</strong> {selected.email}
                </p>
                <p className="text-sm">
                  <strong>Phone / WhatsApp:</strong> {selected.phone}
                </p>
              </>
            )}
            <p className="text-md lh-relaxed">
              {selected.type === "faq" ? selected.question : selected.message}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
