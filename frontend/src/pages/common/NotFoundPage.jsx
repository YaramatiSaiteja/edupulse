import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { HelpCircle, Home } from "lucide-react";

export default function NotFoundPage() {
  const { user } = useAuth();
  const homePath = user
    ? (user.role || "").toUpperCase() === "ADMIN"
      ? "/admin/dashboard"
      : (user.role || "").toUpperCase() === "STUDENT"
        ? "/student/dashboard"
        : "/faculty/dashboard"
    : "/";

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
        style={{ maxWidth: "500px", padding: "44px 32px" }}
      >
        <div
          style={{
            width: "68px",
            height: "68px",
            borderRadius: "50%",
            background: "var(--teal-light)",
            color: "var(--teal-300)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <HelpCircle size={36} />
        </div>
        <h1
          style={{
            fontSize: "3.5rem",
            fontWeight: 900,
            color: "#f8fafc",
            margin: 0,
            fontFamily: "var(--font-mono)",
          }}
        >
          404
        </h1>
        <h2
          style={{
            fontSize: "1.35rem",
            fontWeight: 800,
            color: "#f8fafc",
            marginTop: "8px",
            marginBottom: "8px",
          }}
        >
          Page Not Found
        </h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.9rem",
            lineHeight: 1.6,
            marginBottom: "28px",
          }}
        >
          The requested page or academic route could not be found within the
          EduPulse system.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link to={homePath} className="btn-pulse-primary">
            <Home size={16} /> Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
