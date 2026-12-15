import { useState } from "react";
import { loginAdmin } from "../../services/adminApi";
import Icon from "../common/Icon";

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
        <div className="admin-login-brand">
          <img src="/assets/khurda-logo.webp" alt="Khurda Wushu Crest" />
          <div>
            <span className="eyebrow">Khurda District Wushu</span>
            <h1 className="mb-0">Admin &amp; CMS Portal</h1>
          </div>
        </div>

        <div className="admin-security-note">
          <Icon name="shield" size={16} />
          <span>
            Role-based access control is active. Accounts are provisioned by
            your Platform Admin; public sign-up is disabled.
          </span>
        </div>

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
              <Icon name="shield" size={15} />{" "}
              {submitting ? "Signing in..." : "Sign In to Console"}
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={onBackToSite}
            >
              <Icon name="compass" size={15} /> Back to Website
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
