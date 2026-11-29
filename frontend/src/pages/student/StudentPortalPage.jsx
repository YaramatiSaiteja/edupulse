import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Award,
  BookOpen,
  CalendarCheck,
  CheckCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  Hash,
  Loader2,
  School,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserRound,
} from "lucide-react";
import { attendanceApi, resultApi, studentApi } from "../../services/api";
import { GradeBadge, StudentPageShell } from "./StudentPageShell";
import "./student-pages.css";

const gradeOrder = ["A+", "A", "B", "C", "D", "F"];

export default function StudentPortalPage() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchDashboard() {
      try {
        setLoading(true);
        setError(null);
        const [profData, attData, resData] = await Promise.all([
          studentApi.getMe(),
          attendanceApi.getMe().catch(() => []),
          resultApi.getMe().catch(() => []),
        ]);
        if (isMounted) {
          setProfile(profData);
          setAttendance(Array.isArray(attData) ? attData : []);
          setResults(Array.isArray(resData) ? resData : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load student dashboard records.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    fetchDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <StudentPageShell
        title="Student Dashboard"
        description="Comprehensive overview of your academic standing, enrolled subjects, and attendance health."
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "340px", gap: 14 }}>
          <Loader2 className="animate-spin" size={38} color="var(--teal-600)" />
          <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading your academic workspace...</span>
        </div>
      </StudentPageShell>
    );
  }

  if (error || !profile) {
    return (
      <StudentPageShell
        title="Student Dashboard"
        description="Comprehensive overview of your academic standing, enrolled subjects, and attendance health."
      >
        <div className="pulse-alert-error" role="alert" style={{ margin: "24px 0", display: "flex", gap: 12, alignItems: "center" }}>
          <ShieldAlert size={24} />
          <div>
            <strong>Unable to access student workspace</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>{error || "Profile could not be loaded from the backend."}</p>
          </div>
        </div>
      </StudentPageShell>
    );
  }

  // Initials for avatar
  const initials = profile.name
    ? profile.name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "ST";

  // Attendance metrics
  const totalSessions = attendance.length;
  const presentSessions = attendance.filter(
    (a) => a.status === "PRESENT" || a.status === "LATE",
  ).length;
  const absentSessions = attendance.filter((a) => a.status === "ABSENT").length;
  const attendanceRate =
    totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;
  const isEligibleAttendance = attendanceRate >= 75;

  // Results / Academic metrics
  const totalSubjects = results.length;
  const totalScore = results.reduce((sum, r) => sum + (Number(r.marks) || 0), 0);
  const averageMarks = totalSubjects > 0 ? totalScore / totalSubjects : 0;

  const gradePoints = { "A+": 4.0, A: 3.7, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };
  const gpa =
    totalSubjects > 0
      ? results.reduce((sum, r) => sum + (gradePoints[r.grade] || 2.0), 0) / totalSubjects
      : 0;

  const passedCount = results.filter((r) => Number(r.marks) >= 50).length;

  // Grade counts for distribution
  const gradeDistribution = gradeOrder.map((grade) => ({
    grade,
    count: results.filter((r) => r.grade === grade).length,
  }));
  const maxGradeCount = Math.max(1, ...gradeDistribution.map((item) => item.count));

  // Recent 5 attendance logs
  const recentAttendance = [...attendance].sort((a, b) => (b.date > a.date ? 1 : -1)).slice(0, 5);

  return (
    <StudentPageShell
      title="Student Dashboard"
      description="Comprehensive overview of your academic standing, enrolled subjects, and attendance health."
    >
      <div className="student-page">
        {/* ============================================================
            1. Modern Hero Welcome Card
            ============================================================ */}
        <section className="student-welcome-hero">
          <div className="student-welcome-container">
            <div className="student-profile-lead">
              <div className="student-hero-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="student-hero-details">
                <h2>
                  {profile.name}
                  <span className="student-status-chip">
                    <Sparkles size={12} /> Active Student
                  </span>
                </h2>
                <p className="student-hero-subline">
                  {profile.department || "General"} {profile.year ? `· Year ${profile.year}` : ""} {profile.section ? `· Section ${profile.section}` : ""}
                </p>
                <div className="student-hero-meta">
                  <span>
                    <Hash size={14} color="#5eead4" /> Roll No: <strong>{profile.rollNumber || "Unassigned"}</strong>
                  </span>
                  <span>
                    <UserRound size={14} color="#5eead4" /> Username: <strong>{profile.username}</strong>
                  </span>
                  <span>
                    <School size={14} color="#5eead4" /> Cohort: <strong>{profile.studentClass || profile.department || "Degree"}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="student-hero-actions">
              <Link to="/student/results" className="btn-hero-primary">
                <Award size={16} /> View Results
              </Link>
              <Link to="/student/profile" className="btn-hero-ghost">
                <UserRound size={16} /> Profile Details
              </Link>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. Stat Cards Grid
            ============================================================ */}
        <div className="student-stats-grid">
          {/* Card 1: Attendance */}
          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Attendance Health</span>
              <div
                className="student-stat-card-icon"
                style={{
                  background: isEligibleAttendance || totalSessions === 0 ? "rgba(16, 185, 129, 0.12)" : "rgba(245, 158, 11, 0.12)",
                  color: isEligibleAttendance || totalSessions === 0 ? "#10b981" : "#f59e0b",
                }}
              >
                <CalendarCheck size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {totalSessions > 0 ? `${attendanceRate}%` : "0%"}
            </div>
            <div className="student-stat-card-sub">
              {totalSessions > 0 ? (
                <>
                  <CheckCircle size={14} color={isEligibleAttendance ? "#10b981" : "#f59e0b"} />
                  <span>{presentSessions} of {totalSessions} sessions attended</span>
                </>
              ) : (
                <span>No attendance logged yet</span>
              )}
            </div>
          </article>

          {/* Card 2: Cumulative GPA */}
          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Cumulative GPA</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(13, 148, 136, 0.12)", color: "#0d9488" }}
              >
                <Award size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {totalSubjects > 0 ? gpa.toFixed(2) : "N/A"}{" "}
              <small style={{ fontSize: "0.95rem", color: "var(--text-muted)", fontWeight: 500 }}>/ 4.00</small>
            </div>
            <div className="student-stat-card-sub">
              {totalSubjects > 0 ? (
                <>
                  <TrendingUp size={14} color="#0d9488" />
                  <span>Mean average score: {averageMarks.toFixed(1)}%</span>
                </>
              ) : (
                <span>Evaluations in progress</span>
              )}
            </div>
          </article>

          {/* Card 3: Courses Evaluated */}
          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Published Courses</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(6, 182, 212, 0.12)", color: "#06b6d4" }}
              >
                <BookOpen size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">{totalSubjects}</div>
            <div className="student-stat-card-sub">
              {totalSubjects > 0 ? (
                <>
                  <CheckCircle2 size={14} color="#06b6d4" />
                  <span>{passedCount} passed (≥ 50% marks)</span>
                </>
              ) : (
                <span>No courses graded yet</span>
              )}
            </div>
          </article>

          {/* Card 4: Academic Standing */}
          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Exam Eligibility</span>
              <div
                className="student-stat-card-icon"
                style={{
                  background: isEligibleAttendance || totalSessions === 0 ? "rgba(16, 185, 129, 0.12)" : "rgba(239, 68, 68, 0.12)",
                  color: isEligibleAttendance || totalSessions === 0 ? "#10b981" : "#ef4444",
                }}
              >
                <GraduationCap size={20} />
              </div>
            </div>
            <div
              className="student-stat-card-value"
              style={{
                fontSize: "1.35rem",
                color: isEligibleAttendance || totalSessions === 0 ? "#0d9488" : "#dc2626",
              }}
            >
              {totalSessions === 0 ? "Eligible" : isEligibleAttendance ? "Good Standing" : "Review Required"}
            </div>
            <div className="student-stat-card-sub">
              {isEligibleAttendance || totalSessions === 0 ? (
                <span>Meets 75% attendance threshold</span>
              ) : (
                <span style={{ color: "#dc2626" }}>Below 75% attendance criteria</span>
              )}
            </div>
          </article>
        </div>

        {/* ============================================================
            3. Two-Column Dashboard Panels
            ============================================================ */}
        <div className="student-two-col">
          {/* Panel 1: Attendance Health & Recent Activity */}
          <div className="student-panel-card">
            <div className="student-panel-header">
              <div className="student-panel-header-title">
                <CalendarCheck size={19} />
                <h3>Attendance Summary & Log</h3>
              </div>
              <Link to="/student/attendance" className="btn-pulse-secondary" style={{ fontSize: "0.78rem", padding: "6px 11px" }}>
                Full Register <ExternalLink size={12} />
              </Link>
            </div>

            <div className="student-panel-body">
              {totalSessions > 0 ? (
                <>
                  <div className="attendance-meter-box">
                    <div
                      className="attendance-gauge-dial"
                      style={{
                        background: `conic-gradient(${isEligibleAttendance ? "#0d9488" : "#f59e0b"} 0 ${attendanceRate}%, #e2e8f0 ${attendanceRate}% 100%)`,
                      }}
                    >
                      <div className="attendance-gauge-dial-text">
                        <strong>{attendanceRate}%</strong>
                        <span>Present</span>
                      </div>
                    </div>

                    <div className="attendance-meter-info">
                      <div
                        className="attendance-meter-status"
                        style={{ color: isEligibleAttendance ? "#0d9488" : "#d97706" }}
                      >
                        {isEligibleAttendance ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
                        {isEligibleAttendance ? "Clear for Examinations" : "Attendance Shortage Alert"}
                      </div>
                      <div className="attendance-meter-bar-track">
                        <div
                          className="attendance-meter-bar-fill"
                          style={{
                            width: `${attendanceRate}%`,
                            background: isEligibleAttendance ? "linear-gradient(90deg, #0d9488, #10b981)" : "linear-gradient(90deg, #f59e0b, #ef4444)",
                          }}
                        />
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "var(--text-muted)" }}>
                        <span>Attended: {presentSessions}</span>
                        <span>Absences: {absentSessions}</span>
                        <span>Total: {totalSessions}</span>
                      </div>
                    </div>
                  </div>

                  <h4 style={{ margin: "16px 0 10px", fontSize: "0.85rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Recent Class Attendance
                  </h4>
                  <div className="pulse-table-container">
                    <table className="pulse-table" style={{ minWidth: "100%" }}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Session</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentAttendance.map((rec) => (
                          <tr key={rec.id || rec.date}>
                            <td style={{ fontWeight: 650, color: "var(--text-primary)" }}>
                              {new Date(`${rec.date}T12:00:00`).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>
                            <td>Regular Session</td>
                            <td>
                              <span
                                className={`student-status ${
                                  rec.status === "ABSENT" ? "absent" : ""
                                }`}
                              >
                                {rec.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="student-empty-state">
                  <CalendarCheck size={40} />
                  <h4>No Attendance Sessions Recorded</h4>
                  <p>Daily classroom attendance records entered by faculty will be logged here automatically.</p>
                </div>
              )}
            </div>
          </div>

          {/* Panel 2: Academic Results & Subject Performance */}
          <div className="student-panel-card">
            <div className="student-panel-header">
              <div className="student-panel-header-title">
                <Award size={19} />
                <h3>Course Results & Grades</h3>
              </div>
              <Link to="/student/results" className="btn-pulse-secondary" style={{ fontSize: "0.78rem", padding: "6px 11px" }}>
                All Grades <ExternalLink size={12} />
              </Link>
            </div>

            <div className="student-panel-body">
              {totalSubjects > 0 ? (
                <>
                  <div style={{ marginBottom: 16 }}>
                    {results.slice(0, 4).map((res) => (
                      <div className="student-course-item" key={res.id || res.subject}>
                        <div>
                          <div className="student-course-name">{res.subject}</div>
                          <div className="student-course-meta">
                            Evaluation Score: <strong>{res.marks}/100</strong> · Status:{" "}
                            <span style={{ color: Number(res.marks) >= 50 ? "#0d9488" : "#ef4444", fontWeight: 700 }}>
                              {Number(res.marks) >= 50 ? "Pass" : "Fail"}
                            </span>
                          </div>
                        </div>
                        <GradeBadge grade={res.grade} />
                      </div>
                    ))}
                  </div>

                  <h4 style={{ margin: "18px 0 10px", fontSize: "0.85rem", fontWeight: 700, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    Grade Distribution
                  </h4>
                  <div
                    className="faculty-grade-chart student-grade-chart"
                    role="img"
                    aria-label="Grade distribution"
                  >
                    {gradeDistribution
                      .filter((item) => item.count > 0)
                      .map((item) => (
                        <div className="faculty-grade-row" key={item.grade}>
                          <span className="faculty-grade-label">{item.grade}</span>
                          <div className="faculty-grade-track" aria-hidden="true">
                            <span
                              className="faculty-grade-bar"
                              style={{ width: `${(item.count / maxGradeCount) * 100}%` }}
                            />
                          </div>
                          <strong>{item.count}</strong>
                        </div>
                      ))}
                  </div>
                </>
              ) : (
                <div className="student-empty-state">
                  <Award size={40} />
                  <h4>No Examination Results Published</h4>
                  <p>When examinations are evaluated by faculty, your subject marks and grades will be published here.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ============================================================
            4. Quick Shortcuts Row
            ============================================================ */}
        <section>
          <h3 style={{ margin: "0 0 14px", fontSize: "1.05rem", fontWeight: 750, color: "var(--text-primary)" }}>
            Quick Workspace Links
          </h3>
          <div className="student-shortcuts-grid">
            <Link to="/student/profile" className="student-shortcut-card">
              <div className="student-shortcut-icon">
                <UserRound size={20} />
              </div>
              <div>
                <strong>My Profile</strong>
                <span>Roll number & personal details</span>
              </div>
            </Link>

            <Link to="/student/attendance" className="student-shortcut-card">
              <div className="student-shortcut-icon">
                <CalendarCheck size={20} />
              </div>
              <div>
                <strong>Class Attendance</strong>
                <span>Detailed session logs</span>
              </div>
            </Link>

            <Link to="/student/results" className="student-shortcut-card">
              <div className="student-shortcut-icon">
                <Award size={20} />
              </div>
              <div>
                <strong>Academic Results</strong>
                <span>Semester marks & grades</span>
              </div>
            </Link>

            <div className="student-shortcut-card" style={{ cursor: "default" }}>
              <div className="student-shortcut-icon" style={{ background: "#f1f5f9", color: "var(--text-secondary)" }}>
                <Clock size={20} />
              </div>
              <div>
                <strong>Academic Year</strong>
                <span>Year {profile.year || 1} · {profile.department || "General"}</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </StudentPageShell>
  );
}
