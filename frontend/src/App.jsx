import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

// Layout & Guards
import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import RoleGuard from "./components/auth/RoleGuard";

// Public Pages
import LandingPage from "./pages/common/LandingPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

// Admin Pages
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminStudentsPage from "./pages/admin/AdminStudentsPage";
import AdminFacultyPage from "./pages/admin/AdminFacultyPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

// Faculty Pages
import FacultyDashboardPage from "./pages/faculty/FacultyDashboardPage";
import FacultyAttendancePage from "./pages/faculty/FacultyAttendancePage";
import FacultyResultsPage from "./pages/faculty/FacultyResultsPage";

// Common Pages
import ProfilePage from "./pages/common/ProfilePage";
import UnauthorizedPage from "./pages/common/UnauthorizedPage";
import NotFoundPage from "./pages/common/NotFoundPage";

// Redirect to user's role-specific dashboard
function RoleDashboardRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const role = (user.role || "").toUpperCase();
  if (role === "ADMIN") return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/faculty/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Auth Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Application Shell */}
          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            {/* Direct Dashboard Dispatcher */}
            <Route path="/dashboard" element={<RoleDashboardRedirect />} />

            {/* Admin Routes - Strictly for ADMIN */}
            <Route
              path="/admin/dashboard"
              element={
                <RoleGuard allowedRoles={["ADMIN"]}>
                  <AdminDashboardPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/faculty"
              element={
                <RoleGuard allowedRoles={["ADMIN"]}>
                  <AdminFacultyPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <RoleGuard allowedRoles={["ADMIN"]}>
                  <AdminAnalyticsPage />
                </RoleGuard>
              }
            />

            {/* Faculty Workspace Routes - Accessible by FACULTY and ADMIN */}
            <Route
              path="/faculty/dashboard"
              element={
                <RoleGuard allowedRoles={["FACULTY", "ADMIN"]}>
                  <FacultyDashboardPage />
                </RoleGuard>
              }
            />

            {/* Unified Academic Modules: Students, Attendance, Results */}
            <Route
              path="/students"
              element={
                <RoleGuard allowedRoles={["ADMIN", "FACULTY"]}>
                  <AdminStudentsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/admin/students"
              element={<Navigate to="/students" replace />}
            />

            <Route
              path="/attendance"
              element={
                <RoleGuard allowedRoles={["ADMIN", "FACULTY"]}>
                  <FacultyAttendancePage />
                </RoleGuard>
              }
            />
            <Route
              path="/faculty/attendance"
              element={<Navigate to="/attendance" replace />}
            />

            <Route
              path="/results"
              element={
                <RoleGuard allowedRoles={["ADMIN", "FACULTY"]}>
                  <FacultyResultsPage />
                </RoleGuard>
              }
            />
            <Route
              path="/faculty/results"
              element={<Navigate to="/results" replace />}
            />

            {/* Common Authenticated Routes */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
