import Icon from "../common/Icon";

export default function AdminSubEventsEditor({
  id,
  label,
  value = [],
  onChange,
}) {
  const list = Array.isArray(value) ? value : [];

  const updateRow = (idx, key, nextVal) => {
    const updated = list.map((row, i) =>
      i === idx ? { ...row, [key]: nextVal } : row,
    );
    onChange(updated);
  };

  const addRow = () => {
    onChange([
      ...list,
      {
        id: `sub-${Date.now()}`,
        name: "",
        division: "",
        schedule: "",
        mat: "Mat TBA",
      },
    ]);
  };

  const removeRow = (idx) => {
    onChange(list.filter((_, i) => i !== idx));
  };

  return (
    <div id={id} className="admin-media-box">
      <div className="flex-between mb-sm">
        <span className="form-label mb-0">
          {label} ({list.length})
        </span>
        <button
          type="button"
          className="btn btn--sm btn--outline"
          onClick={addRow}
        >
          <Icon name="plus" size={13} /> Add Sub Event
        </button>
      </div>
      {list.length === 0 ? (
        <p className="text-xs text-muted">
          No sub-events added yet. Click &ldquo;Add Sub Event&rdquo; to list
          divisions, schedules, or mats under this event.
        </p>
      ) : (
        <div className="form-stack">
          {list.map((sub, idx) => (
            <div key={sub.id || idx} className="admin-perm-card">
              <div className="flex-between">
                <strong className="text-xs">Sub Event #{idx + 1}</strong>
                <button
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={() => removeRow(idx)}
                >
                  <Icon name="trash" size={13} /> Remove
                </button>
              </div>
              <div className="admin-checkbox-grid">
                <input
                  type="text"
                  className="input"
                  placeholder="Sub-Event Name *"
                  required
                  maxLength={100}
                  value={sub.name || ""}
                  onChange={(e) => updateRow(idx, "name", e.target.value)}
                />
                <input
                  type="text"
                  className="input"
                  placeholder="Division (e.g. Junior Boys/Girls) *"
                  required
                  maxLength={80}
                  value={sub.division || ""}
                  onChange={(e) => updateRow(idx, "division", e.target.value)}
                />
                <input
                  type="text"
                  className="input"
                  placeholder="Schedule (e.g. Day 1 · 10:00 AM) *"
                  required
                  maxLength={80}
                  value={sub.schedule || ""}
                  onChange={(e) => updateRow(idx, "schedule", e.target.value)}
                />
                <input
                  type="text"
                  className="input"
                  placeholder="Mat / Court (e.g. Mat A)"
                  maxLength={40}
                  value={sub.mat || ""}
                  onChange={(e) => updateRow(idx, "mat", e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
