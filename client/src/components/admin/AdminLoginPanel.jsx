import { useState } from "react";
import toast from "react-hot-toast";
import { useAsyncData } from "../../hooks/useAsyncData";
import {
  loginAdmin,
  requestPasswordReset,
  resetPasswordWithOtp,
} from "../../services/adminApi";
import { getSiteSettings } from "../../services/siteService";
import { getStorageItem, setStorageItem } from "../../utils/storage";
import Icon from "../common/Icon";
import PasswordInput from "../common/PasswordInput";

export default function AdminLoginPanel({ onSuccess, onBackToSite }) {
  const { data: settings } = useAsyncData(getSiteSettings);
  const [email, setEmail] = useState(
    () => getStorageItem("kdwa_admin_email") || "",
  );
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(getStorageItem("kdwa_admin_email")),
  );
  const [mode, setMode] = useState("login");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const cleanEmail = email.trim();
      const data = await loginAdmin(cleanEmail, password, rememberMe);
      setStorageItem("kdwa_admin_email", rememberMe ? cleanEmail : "");
      toast.success("Welcome back to Website Manager");
      onSuccess(data);
    } catch (err) {
      setError(err.message || "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setNotice(res.message);
      if (res.emailSent) {
        toast.success("6-digit OTP sent to your email");
        setMode("otp");
      } else {
        toast.error("Email OTP not sent: configure SMTP in server/.env");
      }
    } catch (err) {
      setError(err.message || "Unable to submit reset request");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);
    try {
      const res = await resetPasswordWithOtp(
        email.trim(),
        otp.trim(),
        newPassword,
      );
      toast.success("Password updated! Sign in with your new password.");
      setMode("login");
      setPassword("");
      setOtp("");
      setNewPassword("");
      setNotice(res.message);
    } catch (err) {
      setError(err.message || "Unable to verify OTP");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-shell admin-login-wrap">
      <div className="panel admin-login-card">
        <div className="admin-login-brand">
          <img
            src={settings?.logo || "/assets/khurda-logo.webp"}
            alt="Khurda Wushu Crest"
          />
          <div>
            <span className="eyebrow">
              {settings?.shortName || "Khurda District Wushu"}
            </span>
            <h1 className="mb-0">
              {mode === "login"
                ? "Staff & Admin Sign In"
                : mode === "forgot"
                  ? "Forgot Password"
                  : "Verify OTP & Reset"}
            </h1>
          </div>
        </div>

        <div className="admin-security-note">
          <Icon name="shield" size={16} />
          <span>
            {mode === "login"
              ? "Authorized association accounts only. Ask your administrator for access if needed."
              : mode === "forgot"
                ? "Enter your account email to receive a 6-digit verification code or notify your administrator."
                : "Enter the 6-digit code sent to your inbox and pick a new password."}
          </span>
        </div>

        {error && (
          <div className="admin-alert mb-md" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <p className="form-status-note mb-md" role="status">
            {notice}
          </p>
        )}

        {mode === "login" && (
          <form className="form-stack" onSubmit={handleLogin}>
            <div>
              <label htmlFor="adminEmail" className="form-label">
                Email Address <span className="req-star">*</span>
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
                Password <span className="req-star">*</span>
              </label>
              <PasswordInput
                id="adminPassword"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <label className="admin-check-row">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me on this device</span>
            </label>
            <div className="flex-row--md mt-xs">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={submitting}
              >
                <Icon name="shield" size={15} />{" "}
                {submitting ? "Signing in..." : "Sign In"}
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={onBackToSite}
              >
                <Icon name="compass" size={15} /> Back to Website
              </button>
            </div>
            <div>
              <button
                type="button"
                className="btn btn--sm btn--outline"
                onClick={() => {
                  setMode("forgot");
                  setError("");
                  setNotice("");
                }}
              >
                Forgot Password?
              </button>
            </div>
          </form>
        )}

        {mode === "forgot" && (
          <form className="form-stack" onSubmit={handleSendOtp}>
            <div>
              <label htmlFor="forgotEmail" className="form-label">
                Account Email <span className="req-star">*</span>
              </label>
              <input
                id="forgotEmail"
                type="email"
                className="input"
                required
                maxLength={120}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="flex-row--md">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={submitting}
              >
                {submitting ? "Sending..." : "Send Verification OTP"}
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setMode("otp")}
              >
                Already have a code?
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setNotice("");
                }}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {mode === "otp" && (
          <form className="form-stack" onSubmit={handleVerifyOtp}>
            <div>
              <label htmlFor="otpCode" className="form-label">
                6-Digit OTP Code <span className="req-star">*</span>
              </label>
              <input
                id="otpCode"
                type="text"
                className="input"
                required
                minLength={6}
                maxLength={6}
                placeholder="6 digits from email"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div>
              <label htmlFor="resetNewPwd" className="form-label">
                New Password (8+ chars, upper, lower &amp; number){" "}
                <span className="req-star">*</span>
              </label>
              <PasswordInput
                id="resetNewPwd"
                required
                minLength={8}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="flex-row--md">
              <button
                type="submit"
                className="btn btn--primary"
                disabled={submitting}
              >
                {submitting ? "Updating..." : "Verify & Set Password"}
              </button>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setMode("login")}
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
