import { useState } from "react";
import { Link } from "react-router-dom";
import { adminLogin } from "../../services/authService";
import "./AdminLogin.css";

const ADMIN_TOKEN_KEY = "adminToken";
const ADMIN_APP_URL = import.meta.env.VITE_ADMIN_APP_URL || "http://localhost:5174";

export function setAdminToken(token) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }
    setLoading(true);
    try {
      const { token } = await adminLogin(email, password);
      setAdminToken(token);
      const redirectUrl = `${ADMIN_APP_URL}?token=${encodeURIComponent(token)}`;
      window.location.href = redirectUrl;
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-header">
          <span className="admin-login-badge" aria-hidden>Admin</span>
          <h1 className="admin-login-title">Admin Login</h1>
          <p className="admin-login-subtitle">Sign in to access the admin panel. No signup for admins.</p>
        </div>
        <form onSubmit={handleSubmit} className="admin-login-form">
          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}
          <label className="admin-login-label">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="admin-login-input"
              autoComplete="email"
              disabled={loading}
            />
          </label>
          <label className="admin-login-label">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="admin-login-input"
              autoComplete="current-password"
              disabled={loading}
            />
          </label>
          <button type="submit" className="admin-login-submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="admin-login-back">
          <Link to="/">← Back to home</Link>
        </p>
      </div>
    </div>
  );
}
