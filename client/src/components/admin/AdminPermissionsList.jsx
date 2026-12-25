import { useState } from "react";
import { groupPermissionsReadable } from "../../config/permissionLabels";

export default function AdminPermissionsList({ user }) {
  const [permQuery, setPermQuery] = useState("");
  const groupedPerms = groupPermissionsReadable(user.permissions || []);
  const q = permQuery.trim().toLowerCase();
  const filteredGroups = groupedPerms
    .map((grp) => ({
      ...grp,
      items: grp.items.filter(
        (it) =>
          !q ||
          `${grp.groupName} ${it.title} ${it.actions.map((a) => a.label).join(" ")}`
            .toLowerCase()
            .includes(q),
      ),
    }))
    .filter((grp) => grp.items.length > 0);

  return (
    <div className="panel">
      <div className="flex-between mb-sm">
        <div>
          <h3>What You Can Manage</h3>
          <p className="text-xs text-muted">
            Organized by website section in plain language. Click any group to
            expand or collapse.
          </p>
        </div>
        <span className="pill pill--gold">
          {filteredGroups.length} Group(s)
        </span>
      </div>
      <div className="toolbar mb-md">
        <input
          type="search"
          className="input input--search-wide"
          placeholder="Search your allowed sections or actions..."
          value={permQuery}
          onChange={(e) => setPermQuery(e.target.value)}
        />
      </div>
      <div className="form-stack">
        {filteredGroups.map((grp) => (
          <details
            key={grp.groupName}
            className="admin-group-details"
            open={Boolean(q)}
          >
            <summary className="admin-group-summary">
              <span>{grp.groupName}</span>
              <span className="pill">{grp.items.length} section(s)</span>
            </summary>
            <div className="admin-group-body">
              {grp.items.map((item) => (
                <details
                  key={item.word}
                  className="admin-perm-card"
                  open={Boolean(q)}
                >
                  <summary className="admin-group-summary">
                    <span>
                      {item.title}
                      {user.isPlatformAdmin && (
                        <span className="text-xs text-muted">
                          {" "}
                          ({item.word})
                        </span>
                      )}
                    </span>
                    <span className="pill">{item.actions.length}</span>
                  </summary>
                  <div className="admin-perm-tags mt-sm">
                    {item.actions.map((act) => (
                      <span key={act.action} className="pill">
                        {act.label}
                        {user.isPlatformAdmin ? ` (${act.action})` : ""}
                      </span>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
