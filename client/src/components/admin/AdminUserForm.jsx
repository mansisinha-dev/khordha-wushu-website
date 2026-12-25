import Icon from "../common/Icon";
import PasswordInput from "../common/PasswordInput";

export default function AdminUserForm({
  formRef,
  editingId,
  name,
  email,
  password,
  roleIds,
  isPlatformAdmin,
  roles,
  currentUser,
  saving,
  canCreateRole,
  canViewRoles,
  onChangeName,
  onChangeEmail,
  onChangePassword,
  onTogglePlatformAdmin,
  onToggleRoleId,
  onOpenQuickRole,
  onOpenRolesPage,
  onCancelEdit,
  onSubmit,
}) {
  return (
    <div ref={formRef} className="panel">
      <div className="flex-between mb-sm">
        <h3>{editingId ? "Edit User / Reset Password" : "Create User"}</h3>
        {editingId && (
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onCancelEdit}
          >
            Cancel Edit
          </button>
        )}
      </div>
      <form className="form-stack" onSubmit={onSubmit}>
        <div>
          <label htmlFor="uName" className="form-label">
            Full Name <span className="req-star">*</span>
          </label>
          <input
            id="uName"
            type="text"
            className="input"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="uEmail" className="form-label">
            Unique Email Address <span className="req-star">*</span>
          </label>
          <input
            id="uEmail"
            type="email"
            className="input"
            required
            maxLength={120}
            value={email}
            onChange={(e) => onChangeEmail(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="uPassword" className="form-label">
            {editingId ? (
              "New Temporary Password (leave blank to keep current)"
            ) : (
              <>
                Initial Password (8+ chars, upper, lower &amp; number){" "}
                <span className="req-star">*</span>
              </>
            )}
          </label>
          <PasswordInput
            id="uPassword"
            required={!editingId}
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => onChangePassword(e.target.value)}
          />
        </div>

        {!editingId && currentUser.isPlatformAdmin && (
          <label className="admin-checkbox-card">
            <input
              type="checkbox"
              checked={isPlatformAdmin}
              onChange={(e) => onTogglePlatformAdmin(e.target.checked)}
            />
            <span>Grant Platform Admin privileges</span>
          </label>
        )}

        <div>
          <div className="flex-between mb-sm">
            <div className="form-label mb-0">Assign Roles</div>
            <div className="flex-row--sm">
              {canCreateRole && (
                <button
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={onOpenQuickRole}
                >
                  <Icon name="plus" size={13} /> Add New Role
                </button>
              )}
              {canViewRoles && onOpenRolesPage && (
                <button
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={onOpenRolesPage}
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
                  onChange={() => onToggleRoleId(role.id)}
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
              ? "Save User Changes"
              : "Create User Account"}
        </button>
      </form>
    </div>
  );
}
