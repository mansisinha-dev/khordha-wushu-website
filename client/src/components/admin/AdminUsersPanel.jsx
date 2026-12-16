import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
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
import AdminUserForm from "./AdminUserForm";

export default function AdminUsersPanel({
  currentUser,
  catalog = [],
  onOpenRoles,
}) {
  const formRef = useRef(null);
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

  const scrollToForm = () => {
    resetForm();
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const startEdit = (user) => {
    setEditingId(user.id);
    setName(user.name);
    setEmail(user.email);
    setPassword("");
    setRoleIds((user.roles || []).map((r) => r.id));
    setIsPlatformAdmin(Boolean(user.isPlatformAdmin));
    setActionError("");
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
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
        toast.success("User details updated!");
      } else {
        await createUser({
          name: name.trim(),
          email: email.trim(),
          password,
          roleIds,
          isPlatformAdmin: currentUser.isPlatformAdmin && isPlatformAdmin,
          mustChangePassword: true,
        });
        toast.success(
          "User account created! First-time password change required.",
        );
      }
      resetForm();
      await loadData();
    } catch (err) {
      setActionError(err.message || "Unable to save user");
      toast.error(err.message || "Unable to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (u) => {
    setActionError("");
    try {
      await toggleUser(u.id);
      toast.success(u.isActive ? "Account turned off" : "Account activated");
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
      toast.success(`Deleted user ${u.name}`);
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
        <div className="flex-between mb-sm">
          <div>
            <span className="eyebrow">Accounts &amp; Access</span>
            <h2 className="mb-xs">Admin &amp; Staff Users</h2>
          </div>
          {can("admin.users.create") && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={scrollToForm}
            >
              <Icon name="plus" size={14} /> Create User
            </button>
          )}
        </div>
        <p className="text-sm text-muted mb-md">
          Each user has one unique email address. New users must set a personal
          password on first sign-in.
        </p>

        {actionError && (
          <div className="admin-alert mb-md" role="alert">
            {actionError}
          </div>
        )}

        {loading || error ? (
          <AsyncState loading={loading} error={error} onRetry={loadData} />
        ) : (
          <div className="admin-table-wrap">
            <table className="medal-table admin-nowrap-table">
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
                          <div className="admin-actions-row">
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
        <AdminUserForm
          formRef={formRef}
          editingId={editingId}
          name={name}
          email={email}
          password={password}
          roleIds={roleIds}
          isPlatformAdmin={isPlatformAdmin}
          roles={roles}
          currentUser={currentUser}
          saving={saving}
          canCreateRole={can("admin.roles.create")}
          canViewRoles={can("admin.roles.view")}
          onChangeName={setName}
          onChangeEmail={setEmail}
          onChangePassword={setPassword}
          onTogglePlatformAdmin={setIsPlatformAdmin}
          onToggleRoleId={toggleRoleId}
          onOpenQuickRole={() => setShowRoleModal(true)}
          onOpenRolesPage={onOpenRoles}
          onCancelEdit={resetForm}
          onSubmit={handleSave}
        />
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
            toast.success(`Role "${createdRole.name}" created & selected!`);
          }
          await loadData();
        }}
      />
    </div>
  );
}
