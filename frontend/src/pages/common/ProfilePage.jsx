import React from "react";
import { useAuth } from "../../context/AuthContext";
import { RoleBadge } from "../../components/ui/Badge";
import {
  User,
  Shield,
  Key,
  CheckCircle2,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = (user?.role || "FACULTY").toUpperCase();
  const isAdmin = role === "ADMIN";
  const isStudent = role === "STUDENT";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const privileges = isAdmin
    ? [
        "Manage student records, including enrollment, updates, and deletion",
        "Record, update, and delete classroom attendance",
        "Submit, edit, and delete student exam results",
        "Access institution-wide academic analytics and administration",
      ]
    : isStudent
      ? [
          "View only your own student profile and class information",
          "View your own attendance records and attendance summary",
          "View your own assessment marks and grade reports",
          "Keep your account and enrollment credentials private",
        ]
      : [
        "Look up student rosters and academic records",
        "Create and update daily classroom attendance",
        "Enter course exam marks and review grade reports",
        "Delete student records and result entries when required",
      ];

  return (
    <section className="profile-page">
      <header className="profile-page-header">
        <div>
          <span className="profile-eyebrow">Account settings</span>
          <h1>Profile & credentials</h1>
          <p>Review your EduPulse identity, access level, and session status.</p>
        </div>
      </header>

      <div className="pulse-card profile-card">
        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">
            {(user?.username || "U").charAt(0).toUpperCase()}
          </div>
          <div className="profile-identity-copy">
            <div className="profile-name-row">
              <h2>{user?.username || "User"}</h2>
              <RoleBadge role={role} />
            </div>
            <p>
              {isStudent
                ? "EduPulse student account"
                : "EduPulse staff account"}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-pulse-secondary profile-signout"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>

        <div className="profile-detail-grid">
          <article className="profile-detail">
            <span>
              <User size={15} /> Username
            </span>
            <strong>{user?.username || "Not available"}</strong>
          </article>
          <article className="profile-detail">
            <span>
              <Shield size={15} /> Account role
            </span>
            <strong>
              {isAdmin
                ? "Administrator"
                : isStudent
                  ? "Student"
                  : "Faculty member"}
            </strong>
          </article>
          <article className="profile-detail">
            <span>
              <CheckCircle2 size={15} /> Session
            </span>
            <strong className="profile-session-status">Authenticated</strong>
          </article>
        </div>

        <section className="profile-access">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <Shield size={17} />
            </div>
            <div>
              <h3>Access & permissions</h3>
              <p>Actions available to your {role.toLowerCase()} account</p>
            </div>
          </div>
          <ul className="profile-permission-list">
            {privileges.map((privilege) => (
              <li key={privilege}>
                <CheckCircle2 size={17} />
                <span>{privilege}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="profile-security-note">
          <div className="profile-section-icon">
            <Key size={17} />
          </div>
          <div>
            <h3>Credential security</h3>
            <p>
              Passwords and session tokens are never displayed here. Your
              authenticated session is used for secure API requests.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
