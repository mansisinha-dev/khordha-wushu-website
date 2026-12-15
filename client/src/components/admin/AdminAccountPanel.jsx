import { useState } from "react";
import {
  requestPasswordReset,
  updateOwnPassword,
} from "../../services/adminApi";

export default function AdminAccountPanel({ user, onPasswordChanged }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("");
  const [resetNote, setResetNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleForgotInside = async () => {
    setError("");
    setResetNote("");
    try {
      const res = await requestPasswordReset(user.email);
      setResetNote(res.message);
    } catch (err) {
      setError(err.message || "Unable to submit reset request");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setStatus("");
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match");
      return;
    }
    setSaving(true);
    try {
      const res = await updateOwnPassword(currentPassword, newPassword);
      setStatus(res.message || "Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onPasswordChanged?.();
    } catch (err) {
      setError(err.message || "Could not update password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-stack">
      <div className="panel">
        <span className="eyebrow">My Account</span>
        <h2 className="mb-xs">{user.name}</h2>
        <p className="text-sm text-muted mb-sm">{user.email}</p>
        <div className="flex-row">
          {user.isPlatformAdmin && (
            <span className="pill pill--gold">Platform Admin</span>
          )}
          {(user.roles || []).map((r) => (
            <span key={r.id} className="pill pill--crimson">
              {r.name}
            </span>
          ))}
        </div>
        {user.mustChangePassword && (
          <div className="admin-alert mt-md" role="status">
            Your password was set or reset by an administrator. Please update it
            below.
          </div>
        )}
      </div>

      <div className="panel">
        <h3 className="mb-sm">Change Password</h3>
        {error && (
          <div className="admin-alert mb-md" role="alert">
            {error}
          </div>
        )}
        {status && (
          <p className="form-status-note mb-md" role="status">
            {status}
          </p>
        )}
        <form className="form-stack" onSubmit={handleChangePassword}>
          <div>
            <label htmlFor="curPwd" className="form-label">
              Current Password
            </label>
            <input
              id="curPwd"
              type="password"
              className="input"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="newPwd" className="form-label">
              New Password (8+ chars, upper, lower &amp; number)
            </label>
            <input
              id="newPwd"
              type="password"
              className="input"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="confirmPwd" className="form-label">
              Confirm New Password
            </label>
            <input
              id="confirmPwd"
              type="password"
              className="input"
              required
              minLength={8}
              maxLength={72}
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
            {!user.isPlatformAdmin && (
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={handleForgotInside}
              >
                Forgot Current Password? Request Reset
              </button>
            )}
          </div>
          {resetNote && (
            <p className="form-status-note" role="status">
              {resetNote}
            </p>
          )}
        </form>
      </div>

      <div className="panel">
        <h3 className="mb-xs">
          Effective Permissions ({(user.permissions || []).length})
        </h3>
        <p className="text-xs text-muted mb-sm">
          Actions allowed across both sidebar visibility and server checks:
        </p>
        <div className="admin-perm-tags">
          {(user.permissions || []).map((code) => (
            <span key={code} className="pill">
              {code}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
