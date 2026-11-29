import React from "react";
import {
  Shield,
  GraduationCap,
  Check,
  X,
  Clock,
  HelpCircle,
} from "lucide-react";

export function RoleBadge({ role }) {
  const r = (role || "FACULTY").toUpperCase();

  if (r === "ADMIN") {
    return (
      <span className="pulse-badge pulse-badge-admin">
        <Shield size={12} />
        Admin
      </span>
    );
  }

  if (r === "STUDENT") {
    return (
      <span className="pulse-badge pulse-badge-student">
        <GraduationCap size={12} />
        Student
      </span>
    );
  }

  return (
    <span className="pulse-badge pulse-badge-faculty">
      <GraduationCap size={12} />
      Faculty
    </span>
  );
}

export function AttendanceBadge({ status }) {
  const s = (status || "PRESENT").toUpperCase();

  switch (s) {
    case "PRESENT":
      return (
        <span className="pulse-badge pulse-badge-present">
          <Check size={12} /> Present
        </span>
      );
    case "ABSENT":
      return (
        <span className="pulse-badge pulse-badge-absent">
          <X size={12} /> Absent
        </span>
      );
    case "LATE":
      return (
        <span className="pulse-badge pulse-badge-late">
          <Clock size={12} /> Late
        </span>
      );
    case "EXCUSED":
      return (
        <span className="pulse-badge pulse-badge-excused">
          <HelpCircle size={12} /> Excused
        </span>
      );
    default:
      return <span className="pulse-badge">{status}</span>;
  }
}

export function GradeBadge({ grade }) {
  const g = (grade || "N/A").toUpperCase();
  let bg = "rgba(100, 116, 139, 0.2)";
  let color = "#94a3b8";
  let border = "rgba(100, 116, 139, 0.3)";

  if (g.startsWith("A")) {
    bg = "rgba(20, 184, 166, 0.15)";
    color = "#2dd4bf";
    border = "rgba(20, 184, 166, 0.35)";
  } else if (g === "B") {
    bg = "rgba(59, 130, 246, 0.15)";
    color = "#60a5fa";
    border = "rgba(59, 130, 246, 0.35)";
  } else if (g === "C") {
    bg = "rgba(245, 158, 11, 0.15)";
    color = "#fbbf24";
    border = "rgba(245, 158, 11, 0.35)";
  } else if (g === "D" || g === "F") {
    bg = "rgba(239, 68, 68, 0.15)";
    color = "#f87171";
    border = "rgba(239, 68, 68, 0.35)";
  }

  return (
    <span
      className="pulse-badge-grade"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: bg,
        color: color,
        border: `1px solid ${border}`,
        minWidth: "32px",
      }}
    >
      {grade}
    </span>
  );
}
