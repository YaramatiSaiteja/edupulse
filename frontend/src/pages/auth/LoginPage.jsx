import React, { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import Toast from "../../components/ui/Toast";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, toast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please provide both username and password.");
      return;
    }
    setIsSubmitting(true);
    try {
      const user = await login(username.trim(), password);
      const role = (user.role || "").toUpperCase();
      const targetDashboard =
        role === "ADMIN"
          ? "/admin/dashboard"
          : role === "STUDENT"
            ? "/student/dashboard"
            : "/faculty/dashboard";
      navigate(targetDashboard, { replace: true });
    } catch (err) {
      setError(
        err.status === 401
          ? "Invalid username or password."
          : err.message || "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-card auth-card-login">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="auth-brand">
          <span className="auth-brand-mark">
            <Sparkles size={25} />
          </span>
          <h1>Welcome back</h1>
          <p>
            Sign in to your Edu<span>Pulse</span> workspace.
          </p>
        </div>
        {error && (
          <div className="pulse-alert-error auth-alert" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="form-label-pulse" htmlFor="username">
              Username
            </label>
            <div className="auth-input-wrap">
              <User className="auth-input-icon" size={18} />
              <input
                id="username"
                type="text"
                className="form-control-pulse auth-input"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>
          <div className="auth-field">
            <label className="form-label-pulse" htmlFor="password">
              Password
            </label>
            <div className="auth-input-wrap">
              <Lock className="auth-input-icon" size={18} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="form-control-pulse auth-input auth-input-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="auth-visibility"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="btn-pulse-primary auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="pulse-spinner auth-spinner" />
                Authenticating...
              </>
            ) : (
              <>
                Sign in to portal <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="auth-footnote">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </p>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
