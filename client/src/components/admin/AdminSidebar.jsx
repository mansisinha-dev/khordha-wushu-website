import Icon from "../common/Icon";

export default function AdminSidebar({
  collapsed,
  onToggleCollapse,
  activeTab,
  accountNav,
  contentNav,
  canInbox,
  settingsRoute,
  onNavigate,
}) {
  return (
    <aside
      className={`admin-sidebar${collapsed ? " admin-sidebar--collapsed" : ""}`}
      aria-label="Admin Navigation"
    >
      <button
        type="button"
        className="admin-collapse-btn"
        aria-expanded={!collapsed}
        title={collapsed ? "Expand menu" : "Collapse menu"}
        onClick={onToggleCollapse}
      >
        <Icon name="menu" size={15} />
        <span className="admin-collapse-label">
          {collapsed ? "" : "Collapse Sidebar"}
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
  );
}
