import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function RoleGuard({ allowedRoles, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = (user.role || "").toUpperCase();
  const normalizedAllowed = allowedRoles.map((r) => r.toUpperCase());

  if (!normalizedAllowed.includes(userRole)) {
    const fallbackDashboard =
      userRole === "ADMIN"
        ? "/admin/dashboard"
        : userRole === "STUDENT"
          ? "/student/dashboard"
          : "/faculty/dashboard";
    return <Navigate to={fallbackDashboard} replace />;
  }

  return children;
}
