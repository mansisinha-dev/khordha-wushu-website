import AdminMediaInput from "./AdminMediaInput";
import AdminSubEventsEditor from "./AdminSubEventsEditor";

export default function AdminCmsForm({
  moduleKey,
  cfg,
  activeForm,
  editingId,
  relations,
  saving,
  onChangeField,
  onClose,
  onSave,
}) {
  return (
    <div className="panel">
      <div className="flex-between mb-sm">
        <h3>
          {cfg.kind === "one"
            ? `Edit ${cfg.label}`
            : editingId
              ? `Edit ${cfg.label} Entry`
              : `Add New ${cfg.label} Entry`}
        </h3>
        {cfg.kind === "many" && (
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onClose}
          >
            Close Form
          </button>
        )}
      </div>

      <form className="form-stack" onSubmit={onSave}>
        {cfg.fields.map((field) => {
          const id = `cms-${moduleKey}-${field.name}`;
          const val = activeForm[field.name];
          if (field.type === "checkbox") {
            return (
              <label key={field.name} className="admin-checkbox-card">
                <input
                  id={id}
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={(e) => onChangeField(field.name, e.target.checked)}
                />
                <span>{field.label}</span>
              </label>
            );
          }
          if (field.type === "subEvents") {
            return (
              <AdminSubEventsEditor
                key={field.name}
                id={id}
                label={field.label}
                value={val}
                onChange={(nextList) => onChangeField(field.name, nextList)}
              />
            );
          }
          if (field.type === "image" || field.type === "video") {
            return (
              <AdminMediaInput
                key={field.name}
                id={id}
                label={field.label}
                value={val}
                kind={field.type}
                required={field.required}
                maxLength={field.maxLength}
                onChange={(nextVal) => onChangeField(field.name, nextVal)}
              />
            );
          }
          return (
            <div key={field.name}>
              <label htmlFor={id} className="form-label">
                {field.label}
                {field.required && <span className="req-star">*</span>}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={id}
                  className="textarea"
                  required={field.required}
                  minLength={field.minLength}
                  maxLength={field.maxLength}
                  value={val ?? ""}
                  onChange={(e) => onChangeField(field.name, e.target.value)}
                />
              ) : field.type === "select" ? (
                <select
                  id={id}
                  className="select"
                  value={val ?? ""}
                  onChange={(e) => onChangeField(field.name, e.target.value)}
                >
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.type === "relation" ? (
                <select
                  id={id}
                  className="select"
                  required={field.required}
                  value={val ?? ""}
                  onChange={(e) => onChangeField(field.name, e.target.value)}
                >
                  {relations.map((rel) => (
                    <option key={rel.id} value={rel.id}>
                      {rel.title || rel.name || rel.id}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={id}
                  type={field.type === "date" ? "date" : "text"}
                  className="input"
                  required={field.required}
                  minLength={field.minLength}
                  maxLength={field.maxLength}
                  value={val ?? ""}
                  onChange={(e) => onChangeField(field.name, e.target.value)}
                />
              )}
              {field.helpText && (
                <p className="text-xs text-muted mt-xs">{field.helpText}</p>
              )}
            </div>
          );
        })}

        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save & Publish"}
        </button>
      </form>
    </div>
  );
}
