import { useCallback, useState } from "react";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getSession, logoutAdmin } from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import AdminAccountPanel from "./AdminAccountPanel";
import AdminLoginPanel from "./AdminLoginPanel";
import AdminRolesPanel from "./AdminRolesPanel";
import AdminUsersPanel from "./AdminUsersPanel";

export default function AdminWorkspace({
  subRoute,
  theme,
  onToggleTheme,
  onNavigate,
}) {
  const fetchSession = useCallback(() => getSession().catch(() => null), []);
  const {
    data: loadedSession,
    loading,
    retry: reloadSession,
  } = useAsyncData(fetchSession, null);
  const [overrideSession, setOverrideSession] = useState(undefined);
  const session =
    overrideSession !== undefined ? overrideSession : loadedSession;
  const activeTab = subRoute || "account";

  if (loading && overrideSession === undefined) {
    return (
      <div className="admin-shell admin-login-wrap">
        <AsyncState loading loadingText="Checking admin session..." />
      </div>
    );
  }

  if (!session?.user) {
    return (
      <AdminLoginPanel
        onSuccess={(data) => {
          setOverrideSession(data);
          onNavigate("/admin/account");
        }}
        onBackToSite={() => onNavigate("/")}
      />
    );
  }

  const user = session.user;
  const catalog = session.catalog || [];
  const hasPerm = (code) =>
    user.isPlatformAdmin || (user.permissions || []).includes(code);

  const handleLogout = async () => {
    await logoutAdmin();
    setOverrideSession(null);
    onNavigate("/admin/login");
  };

  const refreshSession = () => {
    setOverrideSession(undefined);
    reloadSession();
  };

  const navItems = [
    { id: "account", label: "My Account", allowed: true },
    { id: "users", label: "Users", allowed: hasPerm("users.view") },
    {
      id: "roles",
      label: "Roles & Permissions",
      allowed: hasPerm("roles.view"),
    },
  ];

  const contentModules = catalog.filter(
    (s) => s.type !== "Account" && hasPerm(`${s.word}.view`),
  );

  const renderBody = () => {
    if (activeTab === "users") {
      if (!hasPerm("users.view")) {
        return (
          <div className="panel">
            <h2>Access Denied</h2>
            <p className="text-sm text-muted">
              Your roles do not include `users.view`.
            </p>
          </div>
        );
      }
      return <AdminUsersPanel currentUser={user} />;
    }
    if (activeTab === "roles") {
      if (!hasPerm("roles.view")) {
        return (
          <div className="panel">
            <h2>Access Denied</h2>
            <p className="text-sm text-muted">
              Your roles do not include `roles.view`.
            </p>
          </div>
        );
      }
      return <AdminRolesPanel currentUser={user} catalog={catalog} />;
    }
    return <AdminAccountPanel user={user} onPasswordChanged={refreshSession} />;
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="flex-row--md">
          <strong>Khurda District Wushu · Admin Panel</strong>
          <span className="pill pill--gold">
            {user.isPlatformAdmin ? "Platform Admin" : user.name}
          </span>
        </div>
        <div className="flex-row--sm">
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onToggleTheme}
          >
            {theme === "dark" ? "Light Theme" : "Dark Theme"}
          </button>
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={() => onNavigate("/")}
          >
            View Website ↗
          </button>
          <button
            type="button"
            className="btn btn--sm btn--primary"
            onClick={handleLogout}
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="Admin Navigation">
          <div className="admin-sidebar__group">Account &amp; Access</div>
          {navItems
            .filter((item) => item.allowed)
            .map((item) => (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-btn${activeTab === item.id ? " is-active" : ""}`}
                onClick={() => onNavigate(`/admin/${item.id}`)}
              >
                {item.label}
              </button>
            ))}

          {contentModules.length > 0 && (
            <>
              <div className="admin-sidebar__group">
                Permitted CMS Modules ({contentModules.length})
              </div>
              <div className="text-xs text-muted px-xs">
                Unlocked once Step 6 CMS v1.0 screens are added:{" "}
                {contentModules.map((m) => m.label).join(", ")}.
              </div>
            </>
          )}
        </aside>

        <section className="admin-main">{renderBody()}</section>
      </div>
    </div>
  );
}
