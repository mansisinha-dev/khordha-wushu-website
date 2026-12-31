import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { CMS_UI_MODULES } from "../../config/cmsModules";
import { clearServiceCache } from "../../services/serviceUtils";
import AdminAccountPanel from "./AdminAccountPanel";
import AdminAuditPanel from "./AdminAuditPanel";
import AdminCmsModulePanel from "./AdminCmsModulePanel";
import AdminInboxPanel from "./AdminInboxPanel";
import AdminRolesPanel from "./AdminRolesPanel";
import AdminUsersPanel from "./AdminUsersPanel";

function renderDenied(label) {
  return (
    <div className="panel">
      <h2>Access Restricted</h2>
      <p className="text-sm text-muted">
        Your current role does not include access to {label}.
      </p>
    </div>
  );
}

function AdminModuleRoute({ user, hasPerm, onPasswordChanged }) {
  const { moduleKey } = useParams();
  const cfg = CMS_UI_MODULES[moduleKey];
  if (!cfg) {
    return (
      <AdminAccountPanel user={user} onPasswordChanged={onPasswordChanged} />
    );
  }
  return hasPerm(`${cfg.permPrefix}.view`) ? (
    <AdminCmsModulePanel
      key={moduleKey}
      moduleKey={moduleKey}
      currentUser={user}
      onPublished={clearServiceCache}
    />
  ) : (
    renderDenied(cfg.label)
  );
}

export default function AdminRoutes({
  user,
  catalog,
  canInbox,
  hasPerm,
  onPasswordChanged,
  onNavigate,
}) {
  return (
    <Routes>
      <Route
        index
        element={
          <AdminAccountPanel
            user={user}
            onPasswordChanged={onPasswordChanged}
          />
        }
      />
      <Route
        path="account"
        element={
          <AdminAccountPanel
            user={user}
            onPasswordChanged={onPasswordChanged}
          />
        }
      />
      <Route
        path="users"
        element={
          hasPerm("admin.users.view") ? (
            <AdminUsersPanel
              currentUser={user}
              catalog={catalog}
              onOpenRoles={() => onNavigate("/admin/roles")}
            />
          ) : (
            renderDenied("Users")
          )
        }
      />
      <Route
        path="roles"
        element={
          hasPerm("admin.roles.view") ? (
            <AdminRolesPanel currentUser={user} catalog={catalog} />
          ) : (
            renderDenied("Roles & Permissions")
          )
        }
      />
      <Route
        path="audit"
        element={
          hasPerm("admin.audit.view") ? (
            <AdminAuditPanel />
          ) : (
            renderDenied("Activity Log")
          )
        }
      />
      <Route
        path="inbox"
        element={
          canInbox ? (
            <AdminInboxPanel currentUser={user} />
          ) : (
            renderDenied("Visitor Inbox")
          )
        }
      />
      <Route
        path=":moduleKey"
        element={
          <AdminModuleRoute
            user={user}
            hasPerm={hasPerm}
            onPasswordChanged={onPasswordChanged}
          />
        }
      />
      <Route path="*" element={<Navigate to="/admin/account" replace />} />
    </Routes>
  );
}
