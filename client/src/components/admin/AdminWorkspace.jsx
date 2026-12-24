import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CMS_UI_MODULES } from "../../config/cmsModules";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getSession, logoutAdmin } from "../../services/adminApi";
import { clearServiceCache } from "../../services/serviceUtils";
import { getSiteSettings } from "../../services/siteService";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import AdminAccountPanel from "./AdminAccountPanel";
import AdminAuditPanel from "./AdminAuditPanel";
import AdminCmsModulePanel from "./AdminCmsModulePanel";
import AdminInboxPanel from "./AdminInboxPanel";
import AdminLoginPanel from "./AdminLoginPanel";
import AdminOverviewStrip from "./AdminOverviewStrip";
import AdminRolesPanel from "./AdminRolesPanel";
import AdminUsersPanel from "./AdminUsersPanel";

const MODULE_ICONS = {
  announcements: "megaphone",
  news: "newspaper",
  events: "calendar",
  albums: "layers",
  photos: "camera",
  videos: "video",
  achievements: "award",
  dojos: "mapPin",
  members: "users",
  recognitions: "fileText",
  faqs: "helpCircle",
  partners: "shield",
  hero: "compass",
  about: "building",
  values: "check",
  testimonials: "user",
  stats: "grid",
  contact: "mail",
};

const CONTENT_ORDER = [
  "announcements",
  "news",
  "events",
  "partners",
  "albums",
  "photos",
  "videos",
  "achievements",
  "dojos",
  "members",
  "recognitions",
  "faqs",
  "hero",
  "about",
  "values",
  "testimonials",
  "stats",
  "contact",
];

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
  const { data: siteSettings } = useAsyncData(getSiteSettings);
  const [overrideSession, setOverrideSession] = useState(undefined);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const session =
    overrideSession !== undefined ? overrideSession : loadedSession;
  const activeTab = subRoute || "account";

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

  const contentNav = CONTENT_ORDER.map((key) => ({
    id: key,
    icon: MODULE_ICONS[key] || "layers",
    ...CMS_UI_MODULES[key],
  })).filter((cfg) => hasPerm(`${cfg.permPrefix}.view`));

  const canInbox =
    hasPerm("contact.messages.view") || hasPerm("faqs.questions.view");
  const canFullLook = hasPerm("global.look.view");
  const canBasicLook = !canFullLook && hasPerm("global.navbar.view");
  const settingsRoute = canFullLook ? "look" : canBasicLook ? "appearance" : "";

  const renderDenied = (label) => (
    <div className="panel">
      <h2>Access Restricted</h2>
      <p className="text-sm text-muted">
        Your current role does not include access to {label}.
      </p>
    </div>
  );

  const renderBody = () => {
    if (mustChangePwd) {
      return (
        <AdminAccountPanel
          user={user}
          forcePasswordChange
          onPasswordChanged={refreshSession}
        />
      );
    }
    if (activeTab === "users") {
      return hasPerm("admin.users.view") ? (
        <AdminUsersPanel
          currentUser={user}
          catalog={catalog}
          onOpenRoles={() => onNavigate("/admin/roles")}
        />
      ) : (
        renderDenied("Users")
      );
    }
    if (activeTab === "roles") {
      return hasPerm("admin.roles.view") ? (
        <AdminRolesPanel currentUser={user} catalog={catalog} />
      ) : (
        renderDenied("Roles & Permissions")
      );
    }
    if (activeTab === "audit") {
      return hasPerm("admin.audit.view") ? (
        <AdminAuditPanel />
      ) : (
        renderDenied("Activity Log")
      );
    }
    if (activeTab === "inbox") {
      return canInbox ? (
        <AdminInboxPanel currentUser={user} />
      ) : (
        renderDenied("Visitor Inbox")
      );
    }
    if (CMS_UI_MODULES[activeTab]) {
      const cfg = CMS_UI_MODULES[activeTab];
      return hasPerm(`${cfg.permPrefix}.view`) ? (
        <AdminCmsModulePanel
          key={activeTab}
          moduleKey={activeTab}
          currentUser={user}
          onPublished={clearServiceCache}
        />
      ) : (
        renderDenied(cfg.label)
      );
    }
    return <AdminAccountPanel user={user} onPasswordChanged={refreshSession} />;
  };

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
          <aside
            className={`admin-sidebar${sidebarCollapsed ? " admin-sidebar--collapsed" : ""}`}
            aria-label="Admin Navigation"
          >
            <button
              type="button"
              className="admin-collapse-btn"
              aria-expanded={!sidebarCollapsed}
              title={sidebarCollapsed ? "Expand menu" : "Collapse menu"}
              onClick={() => setSidebarCollapsed((prev) => !prev)}
            >
              <Icon name="menu" size={15} />
              <span className="admin-collapse-label">
                {sidebarCollapsed ? "" : "Collapse Sidebar"}
              </span>
            </button>

            <div className="admin-sidebar__group">Account &amp; Access</div>
            {accountNav.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.label}
                className={`admin-nav-btn${activeTab === item.id ? " is-active" : ""}`}
                onClick={() => onNavigate(`/admin/${item.id}`)}
              >
                <Icon name={item.icon} size={15} />
                <span className="admin-nav-label">{item.label}</span>
              </button>
            ))}

            {contentNav.length > 0 && (
              <>
                <div className="admin-sidebar__group">Website Content</div>
                {contentNav.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    className={`admin-nav-btn${activeTab === item.id ? " is-active" : ""}`}
                    onClick={() => onNavigate(`/admin/${item.id}`)}
                  >
                    <Icon name={item.icon} size={15} />
                    <span className="admin-nav-label">{item.label}</span>
                  </button>
                ))}
              </>
            )}

            {(canInbox || settingsRoute) && (
              <>
                <div className="admin-sidebar__group">Inbox &amp; Settings</div>
                {canInbox && (
                  <button
                    type="button"
                    title="Visitor Inbox"
                    className={`admin-nav-btn${activeTab === "inbox" ? " is-active" : ""}`}
                    onClick={() => onNavigate("/admin/inbox")}
                  >
                    <Icon name="inbox" size={15} />
                    <span className="admin-nav-label">Visitor Inbox</span>
                  </button>
                )}
                {settingsRoute && (
                  <button
                    type="button"
                    title="Site Settings"
                    className={`admin-nav-btn${activeTab === settingsRoute ? " is-active" : ""}`}
                    onClick={() => onNavigate(`/admin/${settingsRoute}`)}
                  >
                    <Icon name="sliders" size={15} />
                    <span className="admin-nav-label">Site Settings</span>
                  </button>
                )}
              </>
            )}
          </aside>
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
          {renderBody()}
        </section>
      </div>
    </div>
  );
}
