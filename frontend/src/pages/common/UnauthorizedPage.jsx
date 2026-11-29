import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";

export default function UnauthorizedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const role = (user?.role || "GUEST").toUpperCase();
  const homePath =
    role === "ADMIN"
      ? "/admin/dashboard"
      : role === "STUDENT"
        ? "/student/dashboard"
        : "/faculty/dashboard";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "70vh",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <div
        className="pulse-card"
        style={{
          maxWidth: "520px",
          padding: "40px 32px",
          border: "1px solid rgba(239, 68, 68, 0.35)",
          background: "rgba(10, 18, 40, 0.95)",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "rgba(239, 68, 68, 0.15)",
            color: "#f87171",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <ShieldAlert size={32} />
        </div>

        <h1
          style={{
            fontSize: "1.75rem",
            fontWeight: 800,
            color: "#f8fafc",
            marginBottom: "8px",
          }}
        >
          Access Restricted (403)
        </h1>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.9375rem",
            lineHeight: 1.6,
            marginBottom: "24px",
          }}
        >
          Your current account role{" "}
          <strong style={{ color: "var(--teal-300)" }}>({role})</strong> does
          not possess sufficient authorization permissions to access this
          administrative module or endpoint.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <button onClick={() => navigate(-1)} className="btn-pulse-secondary">
            <ArrowLeft size={16} /> Go Back
          </button>
          <Link to={homePath} className="btn-pulse-primary">
            <Home size={16} /> Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
