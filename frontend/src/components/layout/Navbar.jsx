import React from "react";
import { useAuth } from "../../context/AuthContext";
import { LogOut, User, Menu } from "lucide-react";
import { useNavigate, Link, useLocation } from "react-router-dom";
export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const title = loc.pathname.includes("attendance")
    ? "Attendance"
    : loc.pathname.includes("results")
      ? "Results & grading"
      : loc.pathname.includes("students")
        ? "Students"
        : loc.pathname.includes("analytics")
          ? "Academic analytics"
          : loc.pathname.includes("faculty")
            ? "Faculty workspace"
            : loc.pathname.includes("profile")
              ? "Profile"
              : loc.pathname.includes("student")
                ? "Student dashboard"
                : "Dashboard";
  return (
    <header className="app-topbar">
      <div className="topbar-leading">
        <button
          className="btn-pulse-secondary topbar-menu d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Open navigation"
        >
          <Menu size={18} />
        </button>
        <Link to="/dashboard" className="app-wordmark">
          <span className="app-mark">EP</span>
          <span>
            Edu<span>Pulse</span>
          </span>
        </Link>
        <span className="topbar-title d-none d-md-inline">{title}</span>
      </div>
      <div className="topbar-actions">
        <div className="user-summary d-none d-sm-block">
          <strong>
            {user?.username ||
              ((user?.role || "").toUpperCase() === "STUDENT"
                ? "Student"
                : "Staff member")}
          </strong>
          <span>{(user?.role || "FACULTY").toUpperCase()}</span>
        </div>
        <Link
          to={(user?.role || "").toUpperCase() === "STUDENT" ? "/student/profile" : "/profile"}
          className="btn-pulse-secondary icon-button"
          aria-label="Profile"
        >
          <User size={17} />
        </Link>
        <button
          className="btn-pulse-secondary signout-button"
          onClick={() => {
            logout();
            nav("/login");
          }}
          aria-label="Sign out"
        >
          <LogOut size={16} />
          <span className="d-none d-md-inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
