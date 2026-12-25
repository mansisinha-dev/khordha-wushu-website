import { useState } from "react";
import { getModuleDisplay } from "../../config/permissionLabels";
import { buildPresetPermissions, ROLE_PRESETS } from "../../config/rolePresets";
import { createRole } from "../../services/adminApi";
import Icon from "../common/Icon";
import Modal from "../layout/Modal";

export default function AdminQuickRoleModal({
  isOpen,
  catalog = [],
  canAssign,
  onClose,
  onCreated,
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const assignableScreens = catalog.filter((s) => !s.platformOnly);

  const applyPreset = (preset) => {
    setSelectedPerms(buildPresetPermissions(preset, catalog, canAssign));
  };

  const toggleModuleAll = (screen) => {
    const codes = (screen.actions || [])
      .map((act) => `${screen.word}.${act}`)
      .filter(canAssign);
    const hasAll =
      codes.length > 0 && codes.every((c) => selectedPerms.includes(c));
    setSelectedPerms((prev) =>
      hasAll
        ? prev.filter((c) => !codes.includes(c))
        : [...new Set([...prev, ...codes])],
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await createRole({
        name: name.trim(),
        description: description.trim(),
        permissions: selectedPerms,
      });
      setName("");
      setDescription("");
      setSelectedPerms([]);
      onCreated(res.role);
    } catch (err) {
      setError(err.message || "Unable to create role");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      eyebrow="Roles & Permissions"
      title="Create & Assign New Role"
      onClose={onClose}
    >
      <form className="form-stack text-left" onSubmit={handleSubmit}>
        {error && (
          <div className="admin-alert" role="alert">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="quickRoleName" className="form-label">
            New Role Name <span className="req-star">*</span>
          </label>
          <input
            id="quickRoleName"
            type="text"
            className="input"
            placeholder="e.g. District Coach Coordinator, Event Desk"
            required
            minLength={2}
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="quickRoleDesc" className="form-label">
            Short Description
          </label>
          <input
            id="quickRoleDesc"
            type="text"
            className="input"
            placeholder="What this role can manage..."
            maxLength={160}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div>
          <div className="form-label">Starter Templates</div>
          <div className="flex-row--sm">
            {ROLE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="btn btn--sm btn--outline"
                onClick={() => applyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="form-label">
            Included Modules ({selectedPerms.length} permissions)
          </div>
          <div className="admin-checkbox-grid">
            {assignableScreens.map((screen) => {
              const codes = (screen.actions || [])
                .map((act) => `${screen.word}.${act}`)
                .filter(canAssign);
              const checked =
                codes.length > 0 &&
                codes.every((c) => selectedPerms.includes(c));
              return (
                <label key={screen.word} className="admin-checkbox-card">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!codes.length}
                    onChange={() => toggleModuleAll(screen)}
                  />
                  <span>
                    {getModuleDisplay(screen.word, screen.label).title}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
        <div className="flex-row--md mt-sm">
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={saving}
          >
            <Icon name="plus" size={14} />{" "}
            {saving ? "Creating..." : "Create Role & Select"}
          </button>
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
