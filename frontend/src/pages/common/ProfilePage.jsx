import React from "react";
import { useAuth } from "../../context/AuthContext";
import { RoleBadge } from "../../components/ui/Badge";
import { User, Shield, Key, CheckCircle2, Server, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const role = (user?.role || "FACULTY").toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getPrivileges = () => {
    if (role === "ADMIN") {
      return [
        "Full administrative read/write/delete access across all platform entities",
        "Enroll, modify, and permanently remove student records",
        "Record, modify, and delete student classroom attendance logs",
        "Submit, edit, and delete student exam assessment marks",
        "System cluster monitoring and Spring Cloud API Gateway diagnostics",
        "Institution-wide academic analytics and performance reporting",
      ];
    }
    return [
      "Authorized lookup of student roster and academic records",
      "Submit and update daily classroom attendance entries",
      "Enter course exam marks with automated standardized grade mapping",
      "Track departmental pass rates and class performance benchmarks",
    ];
  };

  return (
    <div
      style={{
        maxWidth: "820px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <div>
        <h2
          style={{
            fontSize: "1.5rem",
            fontWeight: 800,
            color: "#f8fafc",
            margin: 0,
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <User size={24} color="var(--teal-300)" />
          User Profile & Credentials
        </h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.875rem",
            marginTop: "2px",
            marginBottom: 0,
          }}
        >
          Authenticated identity credentials, granted permissions, and active
          JWT session token
        </p>
      </div>

      {/* Profile Overview Card */}
      <div className="pulse-card p-4">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "18px",
            marginBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #0d9488 0%, #0891b2 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "1.6rem",
                color: "#ffffff",
                boxShadow: "var(--shadow-teal)",
              }}
            >
              {(user?.username || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <h3
                  style={{
                    fontSize: "1.35rem",
                    fontWeight: 800,
                    color: "#f8fafc",
                    margin: 0,
                  }}
                >
                  {user?.username}
                </h3>
                <RoleBadge role={role} />
              </div>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  marginTop: "4px",
                  marginBottom: 0,
                }}
              >
                Authorized Staff Identity &bull; EduPulse Academy Information
                System
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="btn-pulse-secondary btn-pulse-sm"
            style={{ gap: "6px" }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        {/* Identity Overview Metrics */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              background: "var(--navy-800)",
              padding: "16px",
              borderRadius: "var(--radius-md)",
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Authorized Role
            </span>
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#f8fafc",
                marginTop: "4px",
              }}
            >
              {role === "ADMIN"
                ? "System Administrator"
                : "Faculty Member / Instructor"}
            </div>
          </div>

          <div
            style={{
              background: "var(--navy-800)",
              padding: "16px",
              borderRadius: "var(--radius-md)",
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Session State
            </span>
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#34d399",
                marginTop: "4px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <CheckCircle2 size={18} /> Authenticated
            </div>
          </div>

          <div
            style={{
              background: "var(--navy-800)",
              padding: "16px",
              borderRadius: "var(--radius-md)",
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                textTransform: "uppercase",
                fontWeight: 700,
              }}
            >
              Gateway Target
            </span>
            <div
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "var(--teal-300)",
                marginTop: "4px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Server size={18} /> Port :8080
            </div>
          </div>
        </div>

        {/* Role Privileges */}
        <div style={{ marginTop: "12px" }}>
          <h4
            style={{
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "#f8fafc",
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Shield size={16} color="var(--teal-300)" />
            Granted Role Operations ({role})
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {getPrivileges().map((priv, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "0.875rem",
                  color: "var(--text-secondary)",
                  padding: "9px 14px",
                  background: "var(--navy-800)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <CheckCircle2
                  size={16}
                  color="#34d399"
                  style={{ flexShrink: 0 }}
                />
                <span>{priv}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Token details */}
        <div
          style={{
            marginTop: "24px",
            paddingTop: "18px",
            borderTop: "1px solid var(--border-subtle)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "0.8125rem",
              color: "var(--text-muted)",
              marginBottom: "8px",
            }}
          >
            <Key size={14} color="var(--teal-300)" /> Active Bearer JWT
            Authorization Token
          </div>
          <div
            style={{
              padding: "12px 14px",
              background: "var(--navy-950)",
              borderRadius: "var(--radius-md)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              color: "var(--teal-300)",
              wordBreak: "break-all",
              border: "1px solid var(--border-subtle)",
              lineHeight: 1.6,
            }}
          >
            {user?.token ? user.token : "No active JWT token found in session."}
          </div>
        </div>
      </div>
    </div>
  );
}
