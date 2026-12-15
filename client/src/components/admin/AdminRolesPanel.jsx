import { useCallback, useState } from "react";
import { buildPresetPermissions, ROLE_PRESETS } from "../../config/rolePresets";
import { useAsyncData } from "../../hooks/useAsyncData";
import {
  createRole,
  deleteRole,
  listRoles,
  toggleRole,
  updateRole,
} from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";

const ACTION_COLS = ["view", "create", "edit", "hide", "delete"];

export default function AdminRolesPanel({ currentUser, catalog = [] }) {
  const fetchRolesList = useCallback(
    () => listRoles().then((res) => res.roles || []),
    [],
  );
  const {
    data: roles,
    loading,
    error,
    retry: loadRoles,
  } = useAsyncData(fetchRolesList, []);
  const [actionError, setActionError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedPerms, setSelectedPerms] = useState([]);
  const [saving, setSaving] = useState(false);

  const can = (code) =>
    currentUser.isPlatformAdmin ||
    (currentUser.permissions || []).includes(code);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setSelectedPerms([]);
    setActionError("");
  };

  const startEdit = (role) => {
    setEditingId(role.id);
    setName(role.name);
    setDescription(role.description || "");
    setSelectedPerms(role.permissions || []);
    setActionError("");
  };

  const togglePerm = (code) => {
    setSelectedPerms((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
  };

  const selectAllAssignable = () => {
    const allCodes = catalog
      .filter((screen) => !screen.platformOnly)
      .flatMap((screen) =>
        screen.actions
          .map((act) => `${screen.word}.${act}`)
          .filter((code) => can(code)),
      );
    setSelectedPerms(allCodes);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionError("");
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        permissions: selectedPerms,
      };
      if (editingId) {
        await updateRole(editingId, payload);
      } else {
        await createRole(payload);
      }
      resetForm();
      await loadRoles();
    } catch (err) {
      setActionError(err.message || "Unable to save role");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (role) => {
    setActionError("");
    try {
      await toggleRole(role.id);
      await loadRoles();
    } catch (err) {
      setActionError(err.message || "Unable to toggle role");
    }
  };

  const handleDelete = async (role) => {
    if (!window.confirm(`Delete role "${role.name}"? This can't be undone.`)) {
      return;
    }
    setActionError("");
    try {
      await deleteRole(role.id);
      await loadRoles();
    } catch (err) {
      setActionError(err.message || "Unable to delete role");
    }
  };

  const showForm =
    (editingId && can("admin.roles.edit")) ||
    (!editingId && can("admin.roles.create"));

  return (
    <div className="form-stack">
      <div className="panel">
        <div className="flex-between mb-sm">
          <div>
            <span className="eyebrow">Roles &amp; Permissions</span>
            <h2 className="mb-xs">Roles Directory</h2>
          </div>
          {can("admin.roles.create") && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={resetForm}
            >
              <Icon name="plus" size={14} /> Add New Role
            </button>
          )}
        </div>
        <p className="text-sm text-muted mb-md">
          Roles group three-part permissions (<code>page.section.action</code>)
          without changing code.
        </p>

        {actionError && (
          <div className="admin-alert mb-md" role="alert">
            {actionError}
          </div>
        )}

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={loadRoles} />
        ) : (
          <div className="medal-table-wrap">
            <table className="medal-table">
              <thead>
                <tr>
                  <th>Role Name</th>
                  <th>Description</th>
                  <th>Users</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((role) => (
                  <tr key={role.id}>
                    <td className="fw-bold">{role.name}</td>
                    <td className="text-sm text-muted">
                      {role.description || "—"}
                    </td>
                    <td>{role.userCount ?? 0}</td>
                    <td>
                      <span
                        className={`pill ${role.isActive ? "pill--gold" : "pill--crimson"}`}
                      >
                        {role.isActive ? "Shown" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="flex-row--sm">
                        {can("admin.roles.edit") && (
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => startEdit(role)}
                          >
                            <Icon name="edit" size={13} /> Edit
                          </button>
                        )}
                        {can("admin.roles.hide") && (
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => handleToggle(role)}
                          >
                            <Icon
                              name={role.isActive ? "eyeOff" : "eye"}
                              size={13}
                            />{" "}
                            {role.isActive ? "Hide" : "Show"}
                          </button>
                        )}
                        {can("admin.roles.delete") && (
                          <button
                            type="button"
                            className="btn btn--sm btn--outline"
                            onClick={() => handleDelete(role)}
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
      </div>

      {showForm && (
        <div className="panel">
          <div className="flex-between mb-sm">
            <h3>{editingId ? "Edit Role" : "Create New Role"}</h3>
            {editingId && (
              <button
                type="button"
                className="btn btn--sm btn--outline"
                onClick={resetForm}
              >
                Cancel Edit
              </button>
            )}
          </div>
          <form className="form-stack" onSubmit={handleSave}>
            <div>
              <label htmlFor="roleName" className="form-label">
                Role Name
              </label>
              <input
                id="roleName"
                type="text"
                className="input"
                required
                minLength={2}
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="roleDesc" className="form-label">
                Description
              </label>
              <input
                id="roleDesc"
                type="text"
                className="input"
                maxLength={160}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <div className="flex-between mb-sm">
                <div className="form-label mb-0">
                  Permissions Matrix ({selectedPerms.length} selected)
                </div>
                <div className="flex-row--sm">
                  {ROLE_PRESETS.slice(0, 4).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={() =>
                        setSelectedPerms(
                          buildPresetPermissions(preset, catalog, can),
                        )
                      }
                    >
                      {preset.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn--sm btn--outline"
                    onClick={selectAllAssignable}
                  >
                    <Icon name="check" size={13} /> Select All
                  </button>
                  <button
                    type="button"
                    className="btn btn--sm btn--outline"
                    onClick={() => setSelectedPerms([])}
                  >
                    <Icon name="close" size={13} /> Clear All
                  </button>
                </div>
              </div>
              <div className="admin-matrix-wrap">
                <table className="admin-matrix">
                  <thead>
                    <tr>
                      <th>Module (`page.section`)</th>
                      {ACTION_COLS.map((act) => (
                        <th key={act}>{act[0].toUpperCase() + act.slice(1)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {catalog.map((screen) => (
                      <tr key={screen.word}>
                        <td>
                          <strong>{screen.label}</strong>{" "}
                          <span className="text-xs text-muted">
                            ({screen.word})
                          </span>
                        </td>
                        {ACTION_COLS.map((act) => {
                          const supported = screen.actions.includes(act);
                          const code = `${screen.word}.${act}`;
                          const assignable = !screen.platformOnly && can(code);
                          return (
                            <td key={act}>
                              {!supported ? (
                                "—"
                              ) : screen.platformOnly ? (
                                <span
                                  className="text-xs text-muted"
                                  title="Platform Admin Only"
                                >
                                  Locked
                                </span>
                              ) : (
                                <input
                                  type="checkbox"
                                  aria-label={`${screen.label} ${act}`}
                                  checked={selectedPerms.includes(code)}
                                  disabled={!assignable}
                                  onChange={() => togglePerm(code)}
                                />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Save Role Changes"
                  : "Create Role"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
