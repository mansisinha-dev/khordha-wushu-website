import { useState } from "react";
import { getModuleDisplay } from "../../config/permissionLabels";
import { buildPresetPermissions, ROLE_PRESETS } from "../../config/rolePresets";
import Icon from "../common/Icon";

const ACTION_LABELS = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "hide", label: "Hide" },
  { key: "delete", label: "Delete" },
];

export default function AdminRoleForm({
  roleFormRef,
  editingId,
  name,
  description,
  selectedPerms,
  catalog,
  can,
  saving,
  onChangeName,
  onChangeDescription,
  onSetSelectedPerms,
  onTogglePerm,
  onCancelEdit,
  onSubmit,
}) {
  const [permSearch, setPermSearch] = useState("");

  const selectAllAssignable = () => {
    const allCodes = catalog
      .filter((screen) => !screen.platformOnly)
      .flatMap((screen) =>
        screen.actions
          .map((act) => `${screen.word}.${act}`)
          .filter((code) => can(code)),
      );
    onSetSelectedPerms(allCodes);
  };

  const q = permSearch.trim().toLowerCase();
  const visibleScreens = catalog.filter((screen) => {
    const meta = getModuleDisplay(screen.word, screen.label);
    return (
      !q ||
      `${meta.title} ${meta.group} ${screen.label}`.toLowerCase().includes(q)
    );
  });

  return (
    <div ref={roleFormRef} className="panel">
      <div className="flex-between mb-sm">
        <h3>{editingId ? "Edit Role" : "Create New Role"}</h3>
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
          <label htmlFor="roleName" className="form-label">
            Role Name <span className="req-star">*</span>
          </label>
          <input
            id="roleName"
            type="text"
            className="input"
            required
            minLength={2}
            maxLength={50}
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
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
            onChange={(e) => onChangeDescription(e.target.value)}
          />
        </div>

        <div>
          <div className="flex-between mb-sm">
            <div className="form-label mb-0">
              Section Permissions ({selectedPerms.length} selected)
            </div>
            <div className="flex-row--sm">
              {ROLE_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="btn btn--sm btn--outline"
                  onClick={() =>
                    onSetSelectedPerms(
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
                onClick={() => onSetSelectedPerms([])}
              >
                <Icon name="close" size={13} /> Clear All
              </button>
            </div>
          </div>
          <div className="toolbar mb-md">
            <input
              type="search"
              className="input input--search-wide"
              placeholder="Search section cards (News, Events, Gallery...)"
              value={permSearch}
              onChange={(e) => setPermSearch(e.target.value)}
            />
          </div>
          <div className="admin-perm-cards-grid">
            {visibleScreens.map((screen) => {
              const meta = getModuleDisplay(screen.word, screen.label);
              return (
                <div key={screen.word} className="admin-perm-card">
                  <div className="admin-perm-card__head">
                    <strong>{meta.title}</strong>
                    <span className="text-xs text-muted">{meta.group}</span>
                  </div>
                  {screen.platformOnly ? (
                    <span className="text-xs text-muted">
                      Platform Admin Only
                    </span>
                  ) : (
                    <div className="admin-perm-card__actions">
                      {ACTION_LABELS.filter((a) =>
                        screen.actions.includes(a.key),
                      ).map((act) => {
                        const code = `${screen.word}.${act.key}`;
                        const assignable = can(code);
                        return (
                          <label key={act.key} className="admin-perm-check">
                            <input
                              type="checkbox"
                              checked={selectedPerms.includes(code)}
                              disabled={!assignable}
                              onChange={() => onTogglePerm(code)}
                            />
                            <span>{act.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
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
  );
}
