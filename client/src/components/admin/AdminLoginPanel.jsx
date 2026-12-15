import { useState } from "react";
import { loginAdmin } from "../../services/adminApi";

export default function AdminLoginPanel({ onSuccess, onBackToSite }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await loginAdmin(email.trim(), password);
      onSuccess(data);
    } catch (err) {
      setError(err.message || "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-shell admin-login-wrap">
      <div className="panel admin-login-card">
        <span className="eyebrow">Khurda District Wushu · Admin Portal</span>
        <h1 className="mb-xs">Admin Sign In</h1>
        <p className="text-sm text-muted mb-md">
          Accounts are created by your Platform Admin or Association Admin.
          Public sign-up is disabled.
        </p>

        {error && (
          <div className="admin-alert mb-md" role="alert">
            {error}
          </div>
        )}

        <form className="form-stack" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="adminEmail" className="form-label">
              Email Address
            </label>
            <input
              id="adminEmail"
              type="email"
              className="input"
              required
              autoComplete="username"
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="adminPassword" className="form-label">
              Password
            </label>
            <input
              id="adminPassword"
              type="password"
              className="input"
              required
              autoComplete="current-password"
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex-row--md mt-sm">
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={onBackToSite}
            >
              ← Back to Website
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
