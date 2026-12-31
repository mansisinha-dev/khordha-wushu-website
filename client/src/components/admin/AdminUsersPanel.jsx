import { useCallback, useReducer, useRef } from "react";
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

const INITIAL_FORM_STATE = {
  editingId: null,
  name: "",
  email: "",
  password: "",
  roleIds: [],
  isPlatformAdmin: false,
  saving: false,
  showRoleModal: false,
  actionError: "",
};

function usersPanelReducer(state, action) {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_ERROR":
      return { ...state, actionError: action.error };
    case "RESET_FORM":
      return {
        ...INITIAL_FORM_STATE,
        showRoleModal: state.showRoleModal,
      };
    case "START_EDIT": {
      const u = action.user;
      return {
        ...state,
        editingId: u.id,
        name: u.name,
        email: u.email,
        password: "",
        roleIds: (u.roles || []).map((r) => r.id),
        isPlatformAdmin: Boolean(u.isPlatformAdmin),
        actionError: "",
      };
    }
    case "TOGGLE_ROLE":
      return {
        ...state,
        roleIds: state.roleIds.includes(action.id)
          ? state.roleIds.filter((x) => x !== action.id)
          : [...state.roleIds, action.id],
      };
    case "SAVE_START":
      return { ...state, saving: true, actionError: "" };
    case "SAVE_END":
      return { ...state, saving: false };
    case "ROLE_MODAL":
      return { ...state, showRoleModal: action.open };
    case "ADD_ROLE":
      return {
        ...state,
        showRoleModal: false,
        roleIds: state.roleIds.includes(action.id)
          ? state.roleIds
          : [...state.roleIds, action.id],
      };
    default:
      return state;
  }
}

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
  const [state, dispatch] = useReducer(usersPanelReducer, INITIAL_FORM_STATE);

  const can = (code) =>
    currentUser.isPlatformAdmin ||
    (currentUser.permissions || []).includes(code);

  const scrollToForm = () => {
    dispatch({ type: "RESET_FORM" });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const startEdit = (user) => {
    dispatch({ type: "START_EDIT", user });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    dispatch({ type: "SAVE_START" });
    try {
      if (state.editingId) {
        const patch = {
          name: state.name.trim(),
          email: state.email.trim(),
          roleIds: state.roleIds,
        };
        if (state.password.trim()) patch.password = state.password;
        await updateUser(state.editingId, patch);
        toast.success("User details updated!");
      } else {
        await createUser({
          name: state.name.trim(),
          email: state.email.trim(),
          password: state.password,
          roleIds: state.roleIds,
          isPlatformAdmin: currentUser.isPlatformAdmin && state.isPlatformAdmin,
          mustChangePassword: true,
        });
        toast.success(
          "User account created! First-time password change required.",
        );
      }
      dispatch({ type: "RESET_FORM" });
      await loadData();
    } catch (err) {
      const msg = err.message || "Unable to save user";
      dispatch({ type: "SET_ERROR", error: msg });
      toast.error(msg);
    } finally {
      dispatch({ type: "SAVE_END" });
    }
  };

  const handleToggle = async (u) => {
    dispatch({ type: "SET_ERROR", error: "" });
    try {
      await toggleUser(u.id);
      toast.success(u.isActive ? "Account turned off" : "Account activated");
      await loadData();
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        error: err.message || "Unable to update account status",
      });
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Delete account "${u.name}"? This can't be undone.`)) {
      return;
    }
    dispatch({ type: "SET_ERROR", error: "" });
    try {
      await deleteUser(u.id);
      toast.success(`Deleted user ${u.name}`);
      await loadData();
    } catch (err) {
      dispatch({
        type: "SET_ERROR",
        error: err.message || "Unable to delete user",
      });
    }
  };

  const showForm =
    (state.editingId && can("admin.users.edit")) ||
    (!state.editingId && can("admin.users.create"));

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

        {state.actionError && (
          <div className="admin-alert mb-md" role="alert">
            {state.actionError}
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
          editingId={state.editingId}
          name={state.name}
          email={state.email}
          password={state.password}
          roleIds={state.roleIds}
          isPlatformAdmin={state.isPlatformAdmin}
          roles={roles}
          currentUser={currentUser}
          saving={state.saving}
          canCreateRole={can("admin.roles.create")}
          canViewRoles={can("admin.roles.view")}
          onChangeName={(val) =>
            dispatch({ type: "SET_FIELD", field: "name", value: val })
          }
          onChangeEmail={(val) =>
            dispatch({ type: "SET_FIELD", field: "email", value: val })
          }
          onChangePassword={(val) =>
            dispatch({ type: "SET_FIELD", field: "password", value: val })
          }
          onTogglePlatformAdmin={(val) =>
            dispatch({
              type: "SET_FIELD",
              field: "isPlatformAdmin",
              value: val,
            })
          }
          onToggleRoleId={(id) => dispatch({ type: "TOGGLE_ROLE", id })}
          onOpenQuickRole={() => dispatch({ type: "ROLE_MODAL", open: true })}
          onOpenRolesPage={onOpenRoles}
          onCancelEdit={() => dispatch({ type: "RESET_FORM" })}
          onSubmit={handleSave}
        />
      )}

      <AdminQuickRoleModal
        isOpen={state.showRoleModal}
        catalog={catalog}
        canAssign={can}
        onClose={() => dispatch({ type: "ROLE_MODAL", open: false })}
        onCreated={async (createdRole) => {
          if (createdRole?.id) {
            dispatch({ type: "ADD_ROLE", id: createdRole.id });
            toast.success(`Role "${createdRole.name}" created & selected!`);
          } else {
            dispatch({ type: "ROLE_MODAL", open: false });
          }
          await loadData();
        }}
      />
    </div>
  );
}
