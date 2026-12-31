import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLocation } from "react-router-dom";
import {
  ADMIN_CONTENT_ORDER,
  ADMIN_MODULE_ICONS,
  CMS_UI_MODULES,
} from "../../config/cmsModules";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getSession, logoutAdmin } from "../../services/adminApi";
import { clearServiceCache } from "../../services/serviceUtils";
import { getSiteSettings } from "../../services/siteService";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import AdminAccountPanel from "./AdminAccountPanel";
import AdminLoginPanel from "./AdminLoginPanel";
import AdminOverviewStrip from "./AdminOverviewStrip";
import AdminRoutes from "./AdminRoutes";
import AdminSidebar from "./AdminSidebar";

export default function AdminWorkspace({ theme, onToggleTheme, onNavigate }) {
  const location = useLocation();
  const fetchSession = useCallback(() => getSession().catch(() => null), []);
  const {
    data: loadedSession,
    loading,
    retry: reloadSession,
  } = useAsyncData(fetchSession, null);
  const { data: siteSettings } = useAsyncData(getSiteSettings);
  const [overrideSession, setOverrideSession] = useState(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const session =
    overrideSession !== undefined ? overrideSession : loadedSession;
  const activeTab =
    location.pathname.replace(/^\/admin\/?/, "").split("/")[0] || "account";

  useEffect(() => {
    const onUnauthorized = () => {
      setOverrideSession(null);
      toast.error("Your admin session expired. Please sign in again.");
      onNavigate("/admin/login");
    };
    window.addEventListener("kdwa:unauthorized", onUnauthorized);
    return () =>
      window.removeEventListener("kdwa:unauthorized", onUnauthorized);
  }, [onNavigate]);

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
  const mustChangePwd = Boolean(user.mustChangePassword);
  const hasPerm = (code) =>
    user.isPlatformAdmin || (user.permissions || []).includes(code);

  const handleLogout = async () => {
    await logoutAdmin();
    setOverrideSession(null);
    onNavigate("/admin/login");
  };

  const refreshSession = () => {
    setOverrideSession(undefined);
    clearServiceCache();
    reloadSession();
  };

  const accountNav = [
    { id: "account", label: "My Account", icon: "user", allowed: true },
    {
      id: "users",
      label: "Users",
      icon: "users",
      allowed: hasPerm("admin.users.view"),
    },
    {
      id: "roles",
      label: "Roles & Permissions",
      icon: "shield",
      allowed: hasPerm("admin.roles.view"),
    },
    {
      id: "audit",
      label: "Activity Log",
      icon: "fileText",
      allowed: hasPerm("admin.audit.view"),
    },
  ].filter((x) => x.allowed);

  const contentNav = ADMIN_CONTENT_ORDER.map((key) => ({
    id: key,
    icon: ADMIN_MODULE_ICONS[key] || "layers",
    ...CMS_UI_MODULES[key],
  })).filter((cfg) => hasPerm(`${cfg.permPrefix}.view`));

  const canInbox =
    hasPerm("contact.messages.view") || hasPerm("faqs.questions.view");
  const canFullLook = hasPerm("global.look.view");
  const canBasicLook = !canFullLook && hasPerm("global.navbar.view");
  const settingsRoute = canFullLook ? "look" : canBasicLook ? "appearance" : "";

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand">
          <img
            src={siteSettings?.logo || "/assets/khurda-logo.webp"}
            alt="Khurda District Wushu Emblem"
            className="admin-brand__logo"
          />
          <div>
            <span className="admin-brand__title">
              {siteSettings?.shortName || "Khurda District Wushu"} · Website
              Manager
            </span>
            <span className="admin-brand__sub">
              Signed in as {user.name} (
              {user.isPlatformAdmin
                ? "Platform Admin"
                : user.roles?.[0]?.name || "Staff"}
              )
            </span>
          </div>
        </div>
        <div className="flex-row--sm">
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={onToggleTheme}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={14} />{" "}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          {!mustChangePwd && (
            <button
              type="button"
              className="btn btn--sm btn--outline"
              onClick={() => onNavigate("/")}
            >
              <Icon name="link" size={14} /> Visitor Site
            </button>
          )}
          <button
            type="button"
            className="btn btn--sm btn--primary"
            onClick={handleLogout}
          >
            <Icon name="logOut" size={14} /> Log Out
          </button>
        </div>
      </header>

      <div
        className={`admin-layout${
          mustChangePwd
            ? " admin-layout--centered"
            : sidebarCollapsed
              ? " admin-layout--collapsed"
              : ""
        }`}
      >
        {!mustChangePwd && (
          <AdminSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
            activeTab={activeTab}
            accountNav={accountNav}
            contentNav={contentNav}
            canInbox={canInbox}
            settingsRoute={settingsRoute}
            onNavigate={onNavigate}
          />
        )}

        <section className="admin-main">
          {!mustChangePwd && (
            <AdminOverviewStrip
              user={user}
              contentNav={contentNav}
              canInbox={canInbox}
              activeTab={activeTab}
              onNavigate={onNavigate}
            />
          )}

          {mustChangePwd ? (
            <AdminAccountPanel
              user={user}
              forcePasswordChange
              onPasswordChanged={refreshSession}
            />
          ) : (
            <AdminRoutes
              user={user}
              catalog={catalog}
              canInbox={canInbox}
              hasPerm={hasPerm}
              onPasswordChanged={refreshSession}
              onNavigate={onNavigate}
            />
          )}
        </section>
      </div>
    </div>
  );
}
