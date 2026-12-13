import { useEffect } from "react";

export default function Modal({ isOpen, eyebrow, title, onClose, children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop is-open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal__head">
          <div>
            <span className="eyebrow" style={{ marginBottom: "0.35rem" }}>
              {eyebrow}
            </span>
            <h3 id="modalTitle">{title}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close Popup"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
