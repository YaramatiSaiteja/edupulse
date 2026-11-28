import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { LogOut, User, Menu, Activity } from "lucide-react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { systemApi } from "../../services/api";
export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [online, setOnline] = useState(false);
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      try {
        const r = await systemApi.checkGateway();
        if (mounted) setOnline(r.online);
      } catch {
        if (mounted) setOnline(false);
      }
    };
    check();
    const i = setInterval(check, 30000);
    return () => {
      mounted = false;
      clearInterval(i);
    };
  }, []);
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
        <span className="gateway-status d-none d-md-flex">
          <Activity size={15} className={online ? "is-online" : "is-offline"} />
          {online ? "Services operational" : "Services offline"}
        </span>
        <div className="user-summary d-none d-sm-block">
          <strong>{user?.username || "Staff member"}</strong>
          <span>{(user?.role || "FACULTY").toUpperCase()}</span>
        </div>
        <Link
          to="/profile"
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
