import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle,
  CheckCircle2,
  GraduationCap,
  Hash,
  LayoutDashboard,
  Loader2,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { attendanceApi, studentApi } from "../../services/api";
import { AttendanceBadge } from "../../components/ui/Badge";
import { StudentPageShell } from "./StudentPageShell";
import "./student-pages.css";

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  const date = new Date(`${dateString}T12:00:00`);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function StudentAttendancePage() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadAttendanceData() {
      try {
        setLoading(true);
        setError(null);
        const [profData, attData] = await Promise.all([
          studentApi.getMe(),
          attendanceApi.getMe().catch(() => []),
        ]);
        if (isMounted) {
          setProfile(profData);
          setAttendance(Array.isArray(attData) ? attData : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load attendance records.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadAttendanceData();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <StudentPageShell
        title="Class Attendance"
        description="Official semester presence logs, session breakdown, and examination eligibility tracking."
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "340px", gap: 14 }}>
          <Loader2 className="animate-spin" size={38} color="var(--teal-600)" />
          <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Retrieving attendance register...</span>
        </div>
      </StudentPageShell>
    );
  }

  if (error || !profile) {
    return (
      <StudentPageShell
        title="Class Attendance"
        description="Official semester presence logs, session breakdown, and examination eligibility tracking."
      >
        <div className="pulse-alert-error" role="alert" style={{ margin: "24px 0", display: "flex", gap: 12, alignItems: "center" }}>
          <ShieldAlert size={24} />
          <div>
            <strong>Unable to access attendance record</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>{error || "Attendance details could not be retrieved."}</p>
          </div>
        </div>
      </StudentPageShell>
    );
  }

  const initials = profile.name
    ? profile.name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  const totalSessions = attendance.length;
  const presentCount = attendance.filter(
    (a) => a.status === "PRESENT" || a.status === "LATE",
  ).length;
  const absentCount = attendance.filter((a) => a.status === "ABSENT").length;
  const overallRate =
    totalSessions > 0 ? Math.round((presentCount / totalSessions) * 100) : 0;
  const isEligible = overallRate >= 75 || totalSessions === 0;

  // Filter attendance records
  const filteredAttendance = attendance
    .filter((record) => {
      if (statusFilter === "ALL") return true;
      if (statusFilter === "PRESENT") return record.status === "PRESENT" || record.status === "LATE";
      return record.status === statusFilter;
    })
    .sort((a, b) => (b.date > a.date ? 1 : -1));

  return (
    <StudentPageShell
      title="Class Attendance"
      description="Official semester presence logs, session breakdown, and examination eligibility tracking."
    >
      <div className="student-page">
        {/* ============================================================
            1. Attendance Hero Banner
            ============================================================ */}
        <section className="student-welcome-hero">
          <div className="student-welcome-container">
            <div className="student-profile-lead">
              <div className="student-hero-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="student-hero-details">
                <h2>
                  Attendance Register: {profile.name}
                  <span
                    className="student-status-chip"
                    style={{
                      background: isEligible ? "rgba(16, 185, 129, 0.25)" : "rgba(245, 158, 11, 0.25)",
                      borderColor: isEligible ? "#34d399" : "#fbbf24",
                      color: isEligible ? "#a7f3d0" : "#fef08a",
                    }}
                  >
                    {isEligible ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                    {totalSessions === 0 ? "Eligibility Active" : isEligible ? "75% Criteria Met" : "Shortage Warning"}
                  </span>
                </h2>
                <p className="student-hero-subline">
                  {profile.department || "General"} {profile.year ? `· Year ${profile.year}` : ""} {profile.section ? `· Section ${profile.section}` : ""}
                </p>
                <div className="student-hero-meta">
                  <span>
                    <Hash size={14} color="#5eead4" /> Roll: <strong>{profile.rollNumber || "Unassigned"}</strong>
                  </span>
                  <span>
                    <CalendarCheck size={14} color="#5eead4" /> Total Sessions: <strong>{totalSessions}</strong>
                  </span>
                  <span>
                    <Sparkles size={14} color="#5eead4" /> Attendance Rate: <strong>{overallRate}%</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="student-hero-actions">
              <Link to="/student" className="btn-hero-primary">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. 4-Metric Stats Grid
            ============================================================ */}
        <div className="student-stats-grid">
          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Overall Presence</span>
              <div
                className="student-stat-card-icon"
                style={{
                  background: isEligible ? "rgba(16, 185, 129, 0.12)" : "rgba(245, 158, 11, 0.12)",
                  color: isEligible ? "#10b981" : "#f59e0b",
                }}
              >
                <CalendarCheck size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {totalSessions > 0 ? `${overallRate}%` : "0%"}
            </div>
            <div className="student-stat-card-sub">
              <span>Classroom attendance ratio</span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Attended Sessions</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(13, 148, 136, 0.12)", color: "#0d9488" }}
              >
                <CheckCircle2 size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">{presentCount}</div>
            <div className="student-stat-card-sub">
              <span>Recorded present in register</span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Logged Absences</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(239, 68, 68, 0.12)", color: "#ef4444" }}
              >
                <XCircle size={20} />
              </div>
            </div>
            <div className="student-stat-card-value" style={{ color: absentCount > 0 ? "#dc2626" : "var(--text-primary)" }}>
              {absentCount}
            </div>
            <div className="student-stat-card-sub">
              <span>Missed classroom sessions</span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Exam Eligibility</span>
              <div
                className="student-stat-card-icon"
                style={{
                  background: isEligible ? "rgba(16, 185, 129, 0.12)" : "rgba(239, 68, 68, 0.12)",
                  color: isEligible ? "#10b981" : "#ef4444",
                }}
              >
                <GraduationCap size={20} />
              </div>
            </div>
            <div className="student-stat-card-value" style={{ fontSize: "1.35rem", color: isEligible ? "#0d9488" : "#dc2626" }}>
              {isEligible ? "Clear / Eligible" : "Action Required"}
            </div>
            <div className="student-stat-card-sub">
              <span>{isEligible ? "Exceeds 75% minimum" : "Below 75% examination rule"}</span>
            </div>
          </article>
        </div>

        {/* ============================================================
            3. Policy Notice Box
            ============================================================ */}
        <div className={`student-policy-box ${isEligible ? "safe" : "warning"}`}>
          <div className="student-policy-box-content">
            {isEligible ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
            <div>
              <strong style={{ fontSize: "0.92rem", display: "block" }}>
                {isEligible
                  ? "Academic Examination Clearance Status: Eligible"
                  : "Attendance Deficit Warning"}
              </strong>
              <p style={{ margin: "2px 0 0", fontSize: "0.82rem" }}>
                {isEligible
                  ? `Your current attendance (${overallRate}%) satisfies the institution's mandatory 75% requirement to write end-semester examinations.`
                  : `Your current attendance (${overallRate}%) is under the 75% cutoff. You must attend upcoming lectures to maintain examination eligibility.`}
              </p>
            </div>
          </div>
          <span style={{ fontSize: "0.78rem", fontWeight: 700, padding: "4px 10px", borderRadius: 4, background: "rgba(0,0,0,0.06)" }}>
            Rule 75% Mandatory
          </span>
        </div>

        {/* ============================================================
            4. Interactive Attendance Register
            ============================================================ */}
        <section className="student-panel-card">
          <div className="student-panel-header" style={{ flexWrap: "wrap", gap: 12 }}>
            <div className="student-panel-header-title">
              <CalendarCheck size={19} />
              <h3>Class Attendance History</h3>
            </div>

            {/* Filter Tabs */}
            <div className="student-filter-bar">
              <button
                className={`student-filter-btn ${statusFilter === "ALL" ? "active" : ""}`}
                onClick={() => setStatusFilter("ALL")}
              >
                All ({attendance.length})
              </button>
              <button
                className={`student-filter-btn ${statusFilter === "PRESENT" ? "active" : ""}`}
                onClick={() => setStatusFilter("PRESENT")}
              >
                Present ({presentCount})
              </button>
              <button
                className={`student-filter-btn ${statusFilter === "ABSENT" ? "active" : ""}`}
                onClick={() => setStatusFilter("ABSENT")}
              >
                Absent ({absentCount})
              </button>
            </div>
          </div>

          <div className="pulse-table-container">
            {filteredAttendance.length > 0 ? (
              <table className="pulse-table">
                <thead>
                  <tr>
                    <th>Session Date</th>
                    <th>Course Discipline</th>
                    <th>Student Identifier</th>
                    <th>Attendance Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAttendance.map((rec) => (
                    <tr key={rec.id || `${rec.date}-${rec.studentId}`}>
                      <td style={{ color: "var(--text-primary)", fontWeight: 700 }}>
                        {formatDate(rec.date)}
                      </td>
                      <td>{profile.department || "Core Session"}</td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <Hash size={12} color="var(--text-muted)" />
                          {profile.rollNumber || "Enrolled"}
                        </span>
                      </td>
                      <td>
                        <AttendanceBadge status={rec.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="student-empty-state">
                <CalendarCheck size={40} />
                <h4>No Matching Attendance Records</h4>
                <p>
                  {statusFilter === "ALL"
                    ? "Classroom sessions logged by faculty will appear here in chronological order."
                    : `No attendance records found matching status "${statusFilter}".`}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </StudentPageShell>
  );
}
