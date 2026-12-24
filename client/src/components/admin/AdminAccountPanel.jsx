import { useState } from "react";
import toast from "react-hot-toast";
import { groupPermissionsReadable } from "../../config/permissionLabels";
import {
  requestEmailOtp,
  requestPasswordReset,
  updateOwnPassword,
  verifyEmailOtp,
} from "../../services/adminApi";
import Icon from "../common/Icon";
import PasswordInput from "../common/PasswordInput";

export default function AdminAccountPanel({
  user,
  forcePasswordChange = false,
  onPasswordChanged,
}) {
  const [panelMode, setPanelMode] = useState(
    forcePasswordChange ? "password" : "",
  );
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [permQuery, setPermQuery] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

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

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }
    setSaving(true);
    try {
      const res = await updateOwnPassword(currentPassword, newPassword);
      toast.success(res.message || "Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      if (!forcePasswordChange) setPanelMode("");
      onPasswordChanged?.();
    } catch (err) {
      setError(err.message || "Could not update password");
    } finally {
      setSaving(false);
    }
  };

  const handleSendEmailOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await requestEmailOtp(newEmail.trim());
      if (res.emailSent) {
        toast.success(res.message);
        setOtpSent(true);
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      setError(err.message || "Unable to send verification code");
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await verifyEmailOtp(newEmail.trim(), emailOtp.trim());
      toast.success(res.message || "Email updated!");
      setNewEmail("");
      setEmailOtp("");
      setOtpSent(false);
      setPanelMode("");
      onPasswordChanged?.();
    } catch (err) {
      setError(err.message || "Unable to verify email code");
    } finally {
      setSaving(false);
    }
  };

  const roleText = user.isPlatformAdmin
    ? "Platform Admin"
    : (user.roles || []).map((r) => r.name).join(", ") || "Staff";

  return (
    <div className="form-stack">
      <div className="panel admin-account-bar">
        <div className="admin-account-bar__meta">
          <strong>{user.name}</strong>
          <span className="text-sm text-muted">{user.email}</span>
          <span className="pill pill--gold">{roleText}</span>
        </div>
        {!forcePasswordChange && (
          <div className="flex-row--sm">
            <button
              type="button"
              className={`btn btn--sm ${panelMode === "password" ? "btn--primary" : "btn--outline"}`}
              onClick={() => {
                setPanelMode((m) => (m === "password" ? "" : "password"));
                setError("");
              }}
            >
              <Icon name="shield" size={14} /> Change Password
            </button>
            <button
              type="button"
              className={`btn btn--sm ${panelMode === "email" ? "btn--primary" : "btn--outline"}`}
              onClick={() => {
                setPanelMode((m) => (m === "email" ? "" : "email"));
                setError("");
              }}
            >
              <Icon name="mail" size={14} /> Update Email
            </button>
          </div>
        )}
      </div>

      {(forcePasswordChange || user.mustChangePassword) && (
        <div className="admin-alert" role="status">
          First-time or reset sign-in detected: please update your password
          below to unlock the rest of your dashboard.
        </div>
      )}

      {error && (
        <div className="admin-alert" role="alert">
          {error}
        </div>
      )}

      {(panelMode === "password" || forcePasswordChange) && (
        <div className="panel">
          <h3 className="mb-sm">Change Password</h3>
          <form className="form-stack" onSubmit={handleChangePassword}>
            <div>
              <label htmlFor="curPwd" className="form-label">
                Current Password <span className="req-star">*</span>
              </label>
              <PasswordInput
                id="curPwd"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="newPwd" className="form-label">
                New Password (8+ chars, upper, lower &amp; number){" "}
                <span className="req-star">*</span>
              </label>
              <PasswordInput
                id="newPwd"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="confirmPwd" className="form-label">
                Confirm New Password <span className="req-star">*</span>
              </label>
              <PasswordInput
                id="confirmPwd"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <div className="flex-row--md">
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={saving}
              >
                {saving ? "Saving..." : "Update Password"}
              </button>
              {!user.isPlatformAdmin && !forcePasswordChange && (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={async () => {
                    try {
                      const res = await requestPasswordReset(user.email);
                      if (res.emailSent) {
                        toast.success(res.message);
                      } else {
                        toast.error(res.message);
                      }
                    } catch (err) {
                      toast.error(err.message);
                    }
                  }}
                >
                  Forgot Password? Send OTP / Request Reset
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {panelMode === "email" && !forcePasswordChange && (
        <div className="panel">
          <h3 className="mb-sm">Update &amp; Verify Email</h3>
          <form
            className="form-stack"
            onSubmit={otpSent ? handleVerifyEmailOtp : handleSendEmailOtp}
          >
            <div>
              <label htmlFor="newEmailInput" className="form-label">
                New Unique Email Address <span className="req-star">*</span>
              </label>
              <input
                id="newEmailInput"
                type="email"
                className="input"
                required
                maxLength={120}
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
            </div>
            {otpSent && (
              <div>
                <label htmlFor="emailOtpInput" className="form-label">
                  6-Digit Verification Code <span className="req-star">*</span>
                </label>
                <input
                  id="emailOtpInput"
                  type="text"
                  className="input"
                  required
                  minLength={6}
                  maxLength={6}
                  value={emailOtp}
                  onChange={(e) =>
                    setEmailOtp(e.target.value.replace(/\D/g, ""))
                  }
                />
              </div>
            )}
            <div className="flex-row--sm">
              <button
                type="submit"
                className="btn btn--primary btn--sm"
                disabled={saving}
              >
                {saving
                  ? "Processing..."
                  : otpSent
                    ? "Verify & Update Email"
                    : "Send Verification OTP"}
              </button>
              {otpSent && (
                <button
                  type="button"
                  className="btn btn--outline btn--sm"
                  onClick={() => setOtpSent(false)}
                >
                  Change Email
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {!forcePasswordChange && (
        <div className="panel">
          <div className="flex-between mb-sm">
            <div>
              <h3>What You Can Manage</h3>
              <p className="text-xs text-muted">
                Organized by website section in plain language. Click any group
                to expand or collapse.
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
      )}
    </div>
  );
}
