import Icon from "../common/Icon";

export default function AdminOverviewStrip({
  user,
  contentNav,
  canInbox,
  activeTab,
  onNavigate,
}) {
  return (
    <>
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__head">
            <span>Role Status</span>
            <Icon name="shield" size={15} />
          </div>
          <div className="admin-kpi-card__val">
            {user.isPlatformAdmin
              ? "Platform Admin"
              : user.roles?.[0]?.name || "Staff"}
          </div>
          <div className="admin-kpi-card__sub">
            {user.isPlatformAdmin
              ? "Unrestricted console governance"
              : `${(user.roles || []).length} assigned role(s)`}
          </div>
        </div>

        <div className="admin-kpi-card admin-kpi-card--gold">
          <div className="admin-kpi-card__head">
            <span>Permitted CMS Modules</span>
            <Icon name="layers" size={15} />
          </div>
          <div className="admin-kpi-card__val">{contentNav.length}</div>
          <div className="admin-kpi-card__sub">
            Sections unlocked for your account
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-card__head">
            <span>Action Scope</span>
            <Icon name="check" size={15} />
          </div>
          <div className="admin-kpi-card__val">
            {user.isPlatformAdmin
              ? "All Actions"
              : (user.permissions || []).length}
          </div>
          <div className="admin-kpi-card__sub">
            Verified across client &amp; API routes
          </div>
        </div>
      </div>

      <div className="admin-quickbar">
        <span className="text-xs fw-bold text-muted">QUICK JUMP:</span>
        <div className="flex-row--sm">
          {contentNav.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`btn btn--sm ${activeTab === item.id ? "btn--primary" : "btn--outline"}`}
              onClick={() => onNavigate(`/admin/${item.id}`)}
            >
              <Icon name={item.icon} size={13} /> {item.label}
            </button>
          ))}
          {canInbox && (
            <button
              type="button"
              className={`btn btn--sm ${activeTab === "inbox" ? "btn--primary" : "btn--outline"}`}
              onClick={() => onNavigate("/admin/inbox")}
            >
              <Icon name="inbox" size={13} /> Inbox
            </button>
          )}
        </div>
      </div>
    </>
  );
}
