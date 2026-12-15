import { useCallback, useState } from "react";
import { CMS_UI_MODULES } from "../../config/cmsModules";
import { useAsyncData } from "../../hooks/useAsyncData";
import { getSession, logoutAdmin } from "../../services/adminApi";
import AsyncState from "../common/AsyncState";
import Icon from "../common/Icon";
import AdminAccountPanel from "./AdminAccountPanel";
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

  const accountNav = [
    { id: "account", label: "My Account", allowed: true },
    { id: "users", label: "Users", allowed: hasPerm("admin.users.view") },
    {
      id: "roles",
      label: "Roles & Permissions",
      allowed: hasPerm("admin.roles.view"),
    },
  ].filter((x) => x.allowed);

  const contentNav = CONTENT_ORDER.map((key) => ({
    id: key,
    icon: MODULE_ICONS[key] || "layers",
    ...CMS_UI_MODULES[key],
  })).filter((cfg) => hasPerm(`${cfg.permPrefix}.view`));

  const canInbox =
    hasPerm("contact.messages.view") || hasPerm("faqs.questions.view");
  const canLook = hasPerm("global.look.view");

  const renderDenied = (perm) => (
    <div className="panel">
      <h2>Access Denied</h2>
      <p className="text-sm text-muted">Your roles do not include `{perm}`.</p>
    </div>
  );

  const renderBody = () => {
    if (activeTab === "users") {
      return hasPerm("admin.users.view") ? (
        <AdminUsersPanel
          currentUser={user}
          catalog={catalog}
          onOpenRoles={() => onNavigate("/admin/roles")}
        />
      ) : (
        renderDenied("admin.users.view")
      );
    }
    if (activeTab === "roles") {
      return hasPerm("admin.roles.view") ? (
        <AdminRolesPanel currentUser={user} catalog={catalog} />
      ) : (
        renderDenied("admin.roles.view")
      );
    }
    if (activeTab === "inbox") {
      return canInbox ? (
        <AdminInboxPanel currentUser={user} />
      ) : (
        renderDenied("contact.messages.view")
      );
    }
    if (CMS_UI_MODULES[activeTab]) {
      const cfg = CMS_UI_MODULES[activeTab];
      return hasPerm(`${cfg.permPrefix}.view`) ? (
        <AdminCmsModulePanel
          key={activeTab}
          moduleKey={activeTab}
          currentUser={user}
        />
      ) : (
        renderDenied(`${cfg.permPrefix}.view`)
      );
    }
    return <AdminAccountPanel user={user} onPasswordChanged={refreshSession} />;
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-brand">
          <img
            src="/assets/khurda-logo.webp"
            alt="Khurda District Wushu Emblem"
            className="admin-brand__logo"
          />
          <div>
            <span className="admin-brand__title">
              Khurda District Wushu · CMS Console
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
          <button
            type="button"
            className="btn btn--sm btn--outline"
            onClick={() => onNavigate("/")}
          >
            <Icon name="link" size={14} /> Visitor Site
          </button>
          <button
            type="button"
            className="btn btn--sm btn--primary"
            onClick={handleLogout}
          >
            <Icon name="logOut" size={14} /> Log Out
          </button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="Admin Navigation">
          <div className="admin-sidebar__group">Account &amp; Access</div>
          {accountNav.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`admin-nav-btn${activeTab === item.id ? " is-active" : ""}`}
              onClick={() => onNavigate(`/admin/${item.id}`)}
            >
              <Icon
                name={
                  item.id === "users"
                    ? "users"
                    : item.id === "roles"
                      ? "shield"
                      : "user"
                }
                size={15}
              />
              <span>{item.label}</span>
            </button>
          ))}

          {contentNav.length > 0 && (
            <>
              <div className="admin-sidebar__group">Website Content</div>
              {contentNav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-btn${activeTab === item.id ? " is-active" : ""}`}
                  onClick={() => onNavigate(`/admin/${item.id}`)}
                >
                  <Icon name={item.icon} size={15} />
                  <span>{item.label}</span>
                </button>
              ))}
            </>
          )}

          {(canInbox || canLook) && (
            <>
              <div className="admin-sidebar__group">Inbox &amp; Settings</div>
              {canInbox && (
                <button
                  type="button"
                  className={`admin-nav-btn${activeTab === "inbox" ? " is-active" : ""}`}
                  onClick={() => onNavigate("/admin/inbox")}
                >
                  <Icon name="inbox" size={15} />
                  <span>Visitor Inbox</span>
                </button>
              )}
              {canLook && (
                <button
                  type="button"
                  className={`admin-nav-btn${activeTab === "look" ? " is-active" : ""}`}
                  onClick={() => onNavigate("/admin/look")}
                >
                  <Icon name="sliders" size={15} />
                  <span>Site Settings</span>
                </button>
              )}
            </>
          )}
        </aside>

        <section className="admin-main">
          <AdminOverviewStrip
            user={user}
            contentNav={contentNav}
            canInbox={canInbox}
            activeTab={activeTab}
            onNavigate={onNavigate}
          />
          {renderBody()}
        </section>
      </div>
    </div>
  );
}
