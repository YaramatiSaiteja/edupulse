import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Sparkles,
  Lock,
  User,
  CheckCircle,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import Toast from "../../components/ui/Toast";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, toast } = useAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    const clean = username.trim();
    if (!clean) {
      setError("Please provide a valid username.");
      return;
    }
    if (!role) {
      setError("Please select a role.");
      return;
    }
    if (!password) {
      setError("Please provide a password.");
      return;
    }
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter identical passwords.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await register(clean, password, role);
      setSuccess(
        res.message ||
          "Account registered successfully! Redirecting to sign in...",
      );
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  const passwordField = (
    id,
    label,
    value,
    setValue,
    shown,
    setShown,
    placeholder,
  ) => (
    <div className="auth-field">
      <label className="form-label-pulse" htmlFor={id}>
        {label}
      </label>
      <div className="auth-input-wrap">
        <Lock className="auth-input-icon" size={18} />
        <input
          id={id}
          type={shown ? "text" : "password"}
          className="form-control-pulse auth-input auth-input-password"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="new-password"
          required
        />
        <button
          type="button"
          className="auth-visibility"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Hide password" : "Show password"}
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
  return (
    <div className="auth-page">
      <div className="auth-card auth-card-register">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="auth-brand">
          <span className="auth-brand-mark">
            <Sparkles size={25} />
          </span>
          <h1>Create your account</h1>
          <p>
            Set up your Edu<span>Pulse</span> workspace account.
          </p>
        </div>
        {error && (
          <div className="pulse-alert-error auth-alert" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="pulse-alert-info auth-alert" role="status">
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label className="form-label-pulse" htmlFor="reg-username">
              {role === "STUDENT" ? "Username provided by faculty" : "Username"}
            </label>
            <div className="auth-input-wrap">
              <User className="auth-input-icon" size={18} />
              <input
                id="reg-username"
                type="text"
                className="form-control-pulse auth-input"
                placeholder={
                  role === "STUDENT"
                    ? "Enter the username created by your faculty"
                    : "Choose a username"
                }
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            {role === "STUDENT" && (
              <p className="auth-note" style={{ marginTop: "8px" }}>
                Use the username your faculty gave you when adding your student
                record.
              </p>
            )}
          </div>
          <div className="auth-field">
            <label className="form-label-pulse" htmlFor="reg-role">
              Role
            </label>
            <select
              id="reg-role"
              className="form-control-pulse auth-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="" disabled>
                Select your role
              </option>
              <option value="FACULTY">Faculty</option>
              <option value="STUDENT">Student</option>
            </select>
          </div>
          {passwordField(
            "reg-password",
            "Password",
            password,
            setPassword,
            showPassword,
            setShowPassword,
            "Minimum 6 characters",
          )}
          {passwordField(
            "reg-confirm",
            "Confirm password",
            confirmPassword,
            setConfirmPassword,
            showConfirmPassword,
            setShowConfirmPassword,
            "Re-enter your password",
          )}
          <button
            type="submit"
            className="btn-pulse-primary auth-submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="pulse-spinner auth-spinner" />
                Registering account...
              </>
            ) : (
              <>
                Register <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
        <p className="auth-footnote">
          Already registered? <Link to="/login">Sign in to your account</Link>
        </p>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
