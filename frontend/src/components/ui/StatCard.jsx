import React from "react";

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  trend,
  color = "teal",
}) {
  const colorMap = {
    teal: {
      border: "rgba(20, 184, 166, 0.35)",
      iconBg: "rgba(20, 184, 166, 0.15)",
      iconColor: "#2dd4bf",
    },
    primary: {
      border: "rgba(20, 184, 166, 0.35)",
      iconBg: "rgba(20, 184, 166, 0.15)",
      iconColor: "#2dd4bf",
    },
    blue: {
      border: "rgba(59, 130, 246, 0.35)",
      iconBg: "rgba(59, 130, 246, 0.15)",
      iconColor: "#60a5fa",
    },
    cyan: {
      border: "rgba(6, 182, 212, 0.35)",
      iconBg: "rgba(6, 182, 212, 0.15)",
      iconColor: "#38bdf8",
    },
    emerald: {
      border: "rgba(16, 185, 129, 0.35)",
      iconBg: "rgba(16, 185, 129, 0.15)",
      iconColor: "#34d399",
    },
    amber: {
      border: "rgba(245, 158, 11, 0.35)",
      iconBg: "rgba(245, 158, 11, 0.15)",
      iconColor: "#fbbf24",
    },
    rose: {
      border: "rgba(239, 68, 68, 0.35)",
      iconBg: "rgba(239, 68, 68, 0.15)",
      iconColor: "#f87171",
    },
  };

  const scheme = colorMap[color] || colorMap.teal;

  return (
    <div
      className="pulse-card p-4"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        position: "relative",
        overflow: "hidden",
        borderLeft: `4px solid ${scheme.iconColor}`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: "12px",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            {title}
          </span>
          <h3
            style={{
              fontSize: "1.9rem",
              fontWeight: 800,
              color: "var(--text-primary)",
              marginTop: "4px",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            {value}
          </h3>
        </div>
        {icon && (
          <div
            style={{
              padding: "12px",
              borderRadius: "12px",
              background: scheme.iconBg,
              color: scheme.iconColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {icon}
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "0.8125rem",
            color: "var(--text-muted)",
            marginTop: "8px",
          }}
        >
          {trend && (
            <span
              style={{
                color: trend.isUp ? "#34d399" : "#f87171",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: "2px",
              }}
            >
              {trend.isUp ? "↑" : "↓"} {trend.text}
            </span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
