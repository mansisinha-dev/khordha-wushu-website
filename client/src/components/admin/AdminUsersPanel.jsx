import { useCallback, useState } from "react";
import { useAsyncData } from "../../hooks/useAsyncData";
import {
  createUser,
  deleteUser,
  listRoles,
  listUsers,
  toggleUser,
  updateUser,
} from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import AdminQuickRoleModal from "./AdminQuickRoleModal";

export default function AdminUsersPanel({
  currentUser,
  catalog = [],
  onOpenRoles,
}) {
  const fetchUsersAndRoles = useCallback(
    () =>
      Promise.all([listUsers(), listRoles()]).then(([uRes, rRes]) => ({
        users: uRes.users || [],
        roles: rRes.roles || [],
      })),
    [],
  );
  const {
    data: loaded,
    loading,
    error,
    retry: loadData,
  } = useAsyncData(fetchUsersAndRoles, { users: [], roles: [] });
  const users = loaded.users;
  const roles = loaded.roles;
  const [actionError, setActionError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleIds, setRoleIds] = useState([]);
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const can = (code) =>
    currentUser.isPlatformAdmin ||
    (currentUser.permissions || []).includes(code);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setRoleIds([]);
    setIsPlatformAdmin(false);
    setActionError("");
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRoleIds((user.roles || []).map((r) => r.id));
    setIsPlatformAdmin(Boolean(user.isPlatformAdmin));
    setActionError("");
  };

  const toggleRoleId = (id) => {
    setRoleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionError("");
    setSaving(true);
    try {
      if (editingId) {
        const patch = { name: name.trim(), email: email.trim(), roleIds };
        if (password.trim()) patch.password = password;
        await updateUser(editingId, patch);
      } else {
        await createUser({
          name: name.trim(),
          email: email.trim(),
          password,
          roleIds,
          isPlatformAdmin: currentUser.isPlatformAdmin && isPlatformAdmin,
          mustChangePassword: true,
        });
      }
      resetForm();
      await loadData();
    } catch (err) {
      setActionError(err.message || "Unable to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (u) => {
    setActionError("");
    try {
      await toggleUser(u.id);
      await loadData();
    } catch (err) {
      setActionError(err.message || "Unable to update account status");
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete account "${u.name}"? This can't be undone.`)) {
      return;
    }
    setActionError("");
    try {
      await deleteUser(u.id);
      await loadData();
    } catch (err) {
      setActionError(err.message || "Unable to delete user");
    }
  };

  const showForm =
    (editingId && can("admin.users.edit")) ||
    (!editingId && can("admin.users.create"));

  return (
    <div className="form-stack">
      <div className="panel">
        <span className="eyebrow">Accounts &amp; Access</span>
        <h2 className="mb-xs">Admin &amp; Staff Users</h2>
        <p className="text-sm text-muted mb-md">
          Platform Admin accounts are protected and cannot be altered or
          disabled by other users.
        </p>

        {actionError && (
          <div className="admin-alert mb-md" role="alert">
            {actionError}
          </div>
        )}

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={loadData} />
        ) : (
          <div className="medal-table-wrap">
            <table className="medal-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Roles</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const locked =
                    u.isPlatformAdmin && !currentUser.isPlatformAdmin;
                  const isSelf = u.id === currentUser.id;
                  return (
                    <tr key={u.id}>
                      <td className="fw-bold">
                        {u.name}{" "}
                        {isSelf && <span className="pill pill--gold">You</span>}
                        {u.resetRequestedAt && (
                          <span className="pill pill--crimson">
                            Reset Requested
                          </span>
                        )}
                      </td>
                      <td className="text-sm text-muted">{u.email}</td>
                      <td>
                        <div className="flex-row--sm">
                          {u.isPlatformAdmin && (
                            <span className="pill pill--gold">
                              Platform Admin
                            </span>
                          )}
                          {(u.roles || []).map((r) => (
                            <span key={r.id} className="pill">
                              {r.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`pill ${u.isActive ? "pill--gold" : "pill--crimson"}`}
                        >
                          {u.isActive ? "Active" : "Turned Off"}
                        </span>
                      </td>
                      <td>
                        {locked ? (
                          <span className="text-xs text-muted">Protected</span>
                        ) : (
                          <div className="flex-row--sm">
                            {can("admin.users.edit") && (
                              <button
                                type="button"
                                className="btn btn--sm btn--outline"
                                onClick={() => startEdit(u)}
                              >
                                <Icon name="edit" size={13} /> Edit
                              </button>
                            )}
                            {can("admin.users.hide") &&
                              !isSelf &&
                              !u.isPlatformAdmin && (
                                <button
                                  type="button"
                                  className="btn btn--sm btn--outline"
                                  onClick={() => handleToggle(u)}
                                >
                                  <Icon
                                    name={u.isActive ? "eyeOff" : "eye"}
                                    size={13}
                                  />{" "}
                                  {u.isActive ? "Turn Off" : "Activate"}
                                </button>
                              )}
                            {can("admin.users.delete") &&
                              !isSelf &&
                              !u.isPlatformAdmin && (
                                <button
                                  type="button"
                                  className="btn btn--sm btn--outline"
                                  onClick={() => handleDelete(u)}
                                >
                                  <Icon name="trash" size={13} /> Delete
                                </button>
                              )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="panel">
          <div className="flex-between mb-sm">
            <h3>{editingId ? "Edit User / Reset Password" : "Create User"}</h3>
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
              <label htmlFor="uName" className="form-label">
                Full Name
              </label>
              <input
                id="uName"
                type="text"
                className="input"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="uEmail" className="form-label">
                Email Address
              </label>
              <input
                id="uEmail"
                type="email"
                className="input"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="uPassword" className="form-label">
                {editingId
                  ? "New Temporary Password (leave blank to keep existing)"
                  : "Initial Password (8+ chars, upper, lower & number)"}
              </label>
              <input
                id="uPassword"
                type="password"
                className="input"
                required={!editingId}
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {!editingId && currentUser.isPlatformAdmin && (
              <label className="admin-checkbox-card">
                <input
                  type="checkbox"
                  checked={isPlatformAdmin}
                  onChange={(e) => setIsPlatformAdmin(e.target.checked)}
                />
                <span>Grant Platform Admin privileges</span>
              </label>
            )}

            <div>
              <div className="flex-between mb-sm">
                <div className="form-label mb-0">Assign Roles</div>
                <div className="flex-row--sm">
                  {can("admin.roles.create") && (
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={() => setShowRoleModal(true)}
                    >
                      <Icon name="plus" size={13} /> Add New Role
                    </button>
                  )}
                  {onOpenRoles && can("admin.roles.view") && (
                    <button
                      type="button"
                      className="btn btn--sm btn--outline"
                      onClick={onOpenRoles}
                    >
                      <Icon name="shield" size={13} /> Manage Roles
                    </button>
                  )}
                </div>
              </div>
              <div className="admin-checkbox-grid">
                {roles.map((role) => (
                  <label key={role.id} className="admin-checkbox-card">
                    <input
                      type="checkbox"
                      checked={roleIds.includes(role.id)}
                      onChange={() => toggleRoleId(role.id)}
                    />
                    <span>
                      {role.name}
                      {role.isActive === false ? " (Hidden)" : ""}
                    </span>
                  </label>
                ))}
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
                  ? "Save Changes"
                  : "Create User Account"}
            </button>
          </form>
        </div>
      )}
      <AdminQuickRoleModal
        isOpen={showRoleModal}
        catalog={catalog}
        canAssign={can}
        onClose={() => setShowRoleModal(false)}
        onCreated={async (createdRole) => {
          setShowRoleModal(false);
          if (createdRole?.id) {
            setRoleIds((prev) =>
              prev.includes(createdRole.id) ? prev : [...prev, createdRole.id],
            );
          }
          await loadData();
        }}
      />
    </div>
  );
}
