import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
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
import AdminRoleForm from "./AdminRoleForm";

export default function AdminRolesPanel({ currentUser, catalog = [] }) {
  const roleFormRef = useRef(null);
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

  const openCreateRole = () => {
    resetForm();
    setTimeout(() => {
      roleFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 30);
  };

  const startEdit = (role) => {
    setEditingId(role.id);
    setName(role.name);
    setDescription(role.description || "");
    setSelectedPerms(role.permissions || []);
    setActionError("");
    setTimeout(() => {
      roleFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 30);
  };

  const togglePerm = (code) => {
    setSelectedPerms((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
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
        toast.success(`Role "${payload.name}" updated!`);
      } else {
        await createRole(payload);
        toast.success(`Role "${payload.name}" created!`);
      }
      resetForm();
      await loadRoles();
    } catch (err) {
      setActionError(err.message || "Unable to save role");
      toast.error(err.message || "Unable to save role");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (role) => {
    setActionError("");
    try {
      await toggleRole(role.id);
      toast.success(
        role.isActive
          ? `Role "${role.name}" hidden`
          : `Role "${role.name}" shown`,
      );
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
      toast.success(`Role "${role.name}" deleted`);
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
            <span className="eyebrow">Access Control</span>
            <h2 className="mb-xs">Roles &amp; Permissions</h2>
          </div>
          {can("admin.roles.create") && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={openCreateRole}
            >
              <Icon name="plus" size={14} /> Add New Role
            </button>
          )}
        </div>
        <p className="text-sm text-muted mb-md">
          Create staff roles and pick which website sections they can view, add,
          edit, hide, or delete.
        </p>

        {actionError && (
          <div className="admin-alert mb-md" role="alert">
            {actionError}
          </div>
        )}

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={loadRoles} />
        ) : (
          <div className="admin-table-wrap">
            <table className="medal-table admin-nowrap-table">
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
                        {role.isActive ? "Active" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="admin-actions-row">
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
        <AdminRoleForm
          roleFormRef={roleFormRef}
          editingId={editingId}
          name={name}
          description={description}
          selectedPerms={selectedPerms}
          catalog={catalog}
          can={can}
          saving={saving}
          onChangeName={setName}
          onChangeDescription={setDescription}
          onSetSelectedPerms={setSelectedPerms}
          onTogglePerm={togglePerm}
          onCancelEdit={resetForm}
          onSubmit={handleSave}
        />
      )}
    </div>
  );
}
