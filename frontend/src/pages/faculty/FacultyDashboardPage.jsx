import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import StatCard from "../../components/ui/StatCard";
import Modal from "../../components/ui/Modal";
import { GradeBadge, AttendanceBadge } from "../../components/ui/Badge";
import {
  CalendarCheck,
  Award,
  Users,
  Search,
  ArrowRight,
  AlertTriangle,
  RotateCcw,
  UserCheck,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

const toLocalDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatCalendarDate = (date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

export default function FacultyDashboardPage() {
  const { user, showToast } = useAuth();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [dashboardDate] = useState(() => new Date());

  // Student Quick Lookup State
  const [lookupQuery, setLookupQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [s, a, r] = await Promise.all([
        studentApi.getAll(),
        attendanceApi.getAll(),
        resultApi.getAll(),
      ]);
      setStudents(s || []);
      setAttendance(a || []);
      setResults(r || []);
    } catch (err) {
      console.error("Faculty dashboard load error:", err);
      setApiError(
        err.message || "Unable to connect to the EduPulse API Gateway.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteStudent = async () => {
    if (!selectedStudent) return;
    try {
      await studentApi.delete(selectedStudent.id);
      showToast("Student record deleted successfully", "success");
      setDeleteConfirmOpen(false);
      setSelectedStudent(null);
      setLookupQuery("");
      await loadData();
    } catch (err) {
      showToast(err.message || "Failed to delete student.", "error");
    }
  };

  const todayStr = toLocalDateKey(dashboardDate);
  const todayAttendance = attendance.filter((a) => a.date === todayStr);
  const todayPresentCount = todayAttendance.filter(
    (a) => String(a.status || "").toUpperCase() === "PRESENT",
  ).length;
  const todayAbsentCount = todayAttendance.filter(
    (a) => String(a.status || "").toUpperCase() === "ABSENT",
  ).length;
  const todayAttendanceRate =
    todayAttendance.length > 0
      ? Math.round((todayPresentCount / todayAttendance.length) * 100)
      : null;

  const attendanceTrend = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(dashboardDate);
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    const dateKey = toLocalDateKey(date);
    const records = attendance.filter((a) => a.date === dateKey);
    const present = records.filter(
      (a) => String(a.status || "").toUpperCase() === "PRESENT",
    ).length;
    const absent = records.filter(
      (a) => String(a.status || "").toUpperCase() === "ABSENT",
    ).length;
    return {
      dateKey,
      label: formatCalendarDate(date),
      present,
      absent,
      unknown: records.length - present - absent,
    };
  });
  const trendMax = Math.max(
    1,
    ...attendanceTrend.map(
      (day) => day.present + day.absent + day.unknown,
    ),
  );
  const hasAttendanceInTrend = attendanceTrend.some(
    (day) => day.present + day.absent + day.unknown > 0,
  );

  const gradeLabels = ["A+", "A", "B", "C", "D", "F"];
  const gradeCounts = gradeLabels.reduce((counts, label) => {
    counts[label] = results.filter(
      (result) => String(result.grade || "").trim().toUpperCase() === label,
    ).length;
    return counts;
  }, {});
  gradeCounts.Unknown = results.filter((result) => {
    const grade = String(result.grade || "").trim().toUpperCase();
    return grade === "" || !gradeLabels.includes(grade);
  }).length;
  const gradeDistribution = [...gradeLabels, "Unknown"].map((label) => ({
    label,
    count: gradeCounts[label],
  }));
  const gradeMax = Math.max(1, ...gradeDistribution.map((item) => item.count));

  // Lookup results
  const matchingStudents = students.filter(
    (s) =>
      lookupQuery.trim() !== "" &&
      (s.name.toLowerCase().includes(lookupQuery.toLowerCase()) ||
        String(s.id) === lookupQuery.trim() ||
        s.email?.toLowerCase().includes(lookupQuery.toLowerCase()) ||
        s.studentClass?.toLowerCase().includes(lookupQuery.toLowerCase())),
  );

  const studentAttendance = selectedStudent
    ? attendance.filter(
        (a) => Number(a.studentId) === Number(selectedStudent.id),
      )
    : [];

  const studentResults = selectedStudent
    ? results.filter((r) => Number(r.studentId) === Number(selectedStudent.id))
    : [];

  return (
    <div
      className="faculty-dashboard-page"
      style={{ display: "flex", flexDirection: "column", gap: "28px" }}
    >
      {/* Welcome Banner */}
      <div
        className="pulse-card p-4 dashboard-welcome"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div>
          <span
            className="dashboard-welcome-kicker"
            style={{
              fontSize: "0.8125rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Faculty Workspace & Academic Operations
          </span>
          <h2
            className="dashboard-welcome-title"
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              marginTop: "4px",
              margin: 0,
            }}
          >
            Instructor Workspace: {user?.username || "Faculty Instructor"}
          </h2>
          <p
            className="dashboard-welcome-description"
            style={{
              fontSize: "0.875rem",
              marginTop: "6px",
              marginBottom: 0,
            }}
          >
            Perform authorized student lookups, record daily classroom
            attendance, and enter assessment marks.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link to="/attendance" className="btn-pulse-primary">
            <CalendarCheck size={16} /> Mark Attendance
          </Link>
          <Link to="/results" className="btn-pulse-secondary">
            <Award size={16} /> Enter Marks
          </Link>
        </div>
      </div>

      {/* Backend Fallback / Offline Banner */}
      {apiError && (
        <div
          className="pulse-alert-error"
          role="alert"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div
            style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}
          >
            <AlertTriangle
              size={20}
              style={{ flexShrink: 0, marginTop: "2px" }}
            />
            <div>
              <strong style={{ fontSize: "0.9rem", color: "inherit" }}>
                Backend Service Notice:
              </strong>
              <div style={{ fontSize: "0.85rem", marginTop: "2px" }}>
                {apiError}
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  marginTop: "4px",
                }}
              >
                Ensure Spring Boot API Gateway (port 8080) and microservices are
                running.
              </div>
            </div>
          </div>
          <button
            onClick={loadData}
            className="btn-pulse-secondary btn-pulse-sm"
            style={{ gap: "6px" }}
          >
            <RotateCcw size={14} /> Retry
          </button>
        </div>
      )}

      {/* KPIs */}
      <div
        className="faculty-summary-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "16px",
          minWidth: 0,
        }}
      >
        <StatCard
          title="Students"
          value={loading ? "..." : students.length}
          subtitle="Currently in student records"
          icon={<Users size={22} />}
          color="teal"
        />
        <StatCard
          title="Present Today"
          value={loading ? "..." : todayPresentCount}
          subtitle={
            loading
              ? "Loading records"
              : `${todayAbsentCount} absent · ${todayAttendance.length} total`
          }
          icon={<CalendarCheck size={22} />}
          color="emerald"
        />
        <StatCard
          title="Today's Attendance"
          value={loading ? "..." : todayAttendanceRate === null ? "—" : `${todayAttendanceRate}%`}
          subtitle={todayAttendance.length ? "Present of records logged" : "No records for today"}
          icon={<UserCheck size={22} />}
          color="cyan"
        />
        <StatCard
          title="Exam Results"
          value={loading ? "..." : results.length}
          subtitle="Assessment records submitted"
          icon={<Award size={22} />}
          color="blue"
        />
      </div>

      {/* Overview charts */}
      <div className="faculty-overview-grid">
        <section className="pulse-card faculty-chart-card" aria-labelledby="attendance-trend-title">
          <div className="faculty-chart-header">
            <div>
              <h3 id="attendance-trend-title">Attendance trend</h3>
              <p>Most recent seven calendar days</p>
            </div>
            <div className="faculty-chart-legend" aria-label="Chart legend">
              <span><i className="legend-present" />Present</span>
              <span><i className="legend-absent" />Absent</span>
              <span><i className="legend-unknown" />Unknown</span>
            </div>
          </div>
          {loading ? (
            <div className="faculty-chart-empty">Loading attendance records…</div>
          ) : attendance.length === 0 ? (
            <div className="faculty-chart-empty">No attendance records have been logged.</div>
          ) : !hasAttendanceInTrend ? (
            <div className="faculty-chart-empty">
              No attendance records in the last seven calendar days.
            </div>
          ) : (
            <div
              className="faculty-trend-chart"
              role="img"
              aria-label={`Seven-day attendance: ${attendanceTrend
                .map((day) => `${day.label}: ${day.present} present, ${day.absent} absent${day.unknown ? `, ${day.unknown} unknown` : ""}`)
                .join("; ")}`}
            >
              {attendanceTrend.map((day) => {
                const presentHeight =
                  day.present > 0 ? (day.present / trendMax) * 100 : 0;
                const absentHeight =
                  day.absent > 0 ? (day.absent / trendMax) * 100 : 0;
                const unknownHeight =
                  day.unknown > 0 ? (day.unknown / trendMax) * 100 : 0;
                const total = day.present + day.absent + day.unknown;
                return (
                  <div className="faculty-trend-day" key={day.dateKey}>
                    <div className="faculty-trend-values">
                      <span>{total > 0 ? total : "—"}</span>
                    </div>
                    <div className="faculty-trend-bar" aria-hidden="true">
                      {day.present > 0 && (
                        <span
                          className="faculty-trend-present"
                          style={{ height: `${presentHeight}%` }}
                          title={`${day.present} present`}
                        />
                      )}
                      {day.absent > 0 && (
                        <span
                          className="faculty-trend-absent"
                          style={{ height: `${absentHeight}%` }}
                          title={`${day.absent} absent`}
                        />
                      )}
                      {day.unknown > 0 && (
                        <span
                          className="faculty-trend-unknown"
                          style={{ height: `${unknownHeight}%` }}
                          title={`${day.unknown} unknown status`}
                        />
                      )}
                    </div>
                    <div className="faculty-trend-label">{day.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="pulse-card faculty-chart-card" aria-labelledby="grade-distribution-title">
          <div className="faculty-chart-header">
            <div>
              <h3 id="grade-distribution-title">Grade distribution</h3>
              <p>Based on current result records</p>
            </div>
          </div>
          {loading ? (
            <div className="faculty-chart-empty">Loading assessment records…</div>
          ) : results.length === 0 ? (
            <div className="faculty-chart-empty">No assessment results have been submitted.</div>
          ) : (
            <div
              className="faculty-grade-chart"
              role="img"
              aria-label={`Grade distribution: ${gradeDistribution
                .map((item) => `${item.label}: ${item.count}`)
                .join(", ")}`}
            >
              {gradeDistribution.map((item) => (
                <div className="faculty-grade-row" key={item.label}>
                  <span className="faculty-grade-label">{item.label}</span>
                  <div className="faculty-grade-track" aria-hidden="true">
                    <span
                      className={item.label === "Unknown" ? "faculty-grade-bar unknown" : "faculty-grade-bar"}
                      style={{ width: `${item.count > 0 ? (item.count / gradeMax) * 100 : 0}%` }}
                    />
                  </div>
                  <strong>{item.count}</strong>
                </div>
              ))}
              {gradeCounts.Unknown > 0 && (
                <p className="faculty-grade-note">
                  Unknown includes missing or unrecognized grade values.
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Authorized Student Lookup Module */}
      <div className="pulse-card">
        <div className="card-header-custom">
          <div>
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                color: "var(--text-primary)",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Search size={18} color="var(--teal-300)" />
              Authorized Student Lookup & Academic Overview
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                margin: "2px 0 0 0",
              }}
            >
              Search any student to immediately inspect their attendance record
              and exam grades
            </p>
          </div>
        </div>

        <div className="card-body-custom">
          <div
            style={{
              position: "relative",
              maxWidth: "520px",
              marginBottom: "20px",
            }}
          >
            <input
              type="text"
              className="form-control-pulse"
              placeholder="Search by student name, ID (e.g. 1), or class (e.g. CS-101)..."
              value={lookupQuery}
              onChange={(e) => {
                setLookupQuery(e.target.value);
                setSelectedStudent(null);
              }}
              style={{ paddingLeft: "40px" }}
            />
            <Search
              size={18}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
              }}
            />
          </div>

          {/* Search suggestions if typing */}
          {lookupQuery && !selectedStudent && (
            <div style={{ marginBottom: "20px" }}>
              {matchingStudents.length === 0 ? (
                <div
                  style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}
                >
                  No students matching "{lookupQuery}".
                </div>
              ) : (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {matchingStudents.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSelectedStudent(s)}
                      className="btn-pulse-secondary btn-pulse-sm"
                      style={{ gap: "6px" }}
                    >
                      <UserCheck size={14} color="var(--teal-300)" />
                      <span>{s.name}</span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        ({s.studentClass} - Sec {s.section})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Selected Student Details Card */}
          {selectedStudent ? (
            <div
              style={{
                background: "var(--bg-surface-elevated)",
                border: "1px solid var(--border-medium)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
              }}
            >
              <div
                className="faculty-selected-student-header"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                  gap: "16px",
                  marginBottom: "20px",
                }}
              >
                <div
                  className="faculty-selected-student-identity"
                  style={{ display: "flex", alignItems: "center", gap: "14px" }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      flex: "0 0 48px",
                      borderRadius: "12px",
                      background: "var(--teal-light)",
                      color: "var(--teal-300)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: "1.2rem",
                    }}
                  >
                    {selectedStudent.name.charAt(0)}
                  </div>
                  <div className="faculty-selected-student-copy">
                    <h4
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 800,
                        color: "var(--text-primary)",
                        margin: 0,
                      }}
                    >
                      {selectedStudent.name}
                    </h4>
                    <div
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--text-secondary)",
                        marginTop: "2px",
                      }}
                    >
                      ID: #{selectedStudent.id} &bull; Class:{" "}
                      <strong style={{ color: "var(--teal-300)" }}>
                        {selectedStudent.studentClass}
                      </strong>{" "}
                      &bull; Section: {selectedStudent.section} &bull;{" "}
                      {selectedStudent.email}
                    </div>
                  </div>
                </div>

                <div className="faculty-selected-student-actions" style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    onClick={() => setSelectedStudent(null)}
                    className="btn-pulse-secondary btn-pulse-sm faculty-selected-student-action"
                  >
                    Clear Selection
                  </button>
                  <button
                    onClick={() => setDeleteConfirmOpen(true)}
                    className="btn-pulse-danger btn-pulse-sm faculty-selected-student-action"
                    title="Delete this student"
                  >
                    <Trash2 size={14} /> Delete Student
                  </button>
                </div>
              </div>

              {/* Attendance and Results breakdown */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
                  gap: "20px",
                  minWidth: 0,
                }}
              >
                {/* Attendance Summary */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid var(--border-subtle)",
                    padding: "16px",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <h5
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      marginBottom: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <CalendarCheck size={16} color="var(--teal-300)" />
                    Attendance Records ({studentAttendance.length})
                  </h5>
                  {studentAttendance.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      No attendance logged for this student yet.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {studentAttendance.slice(0, 5).map((att) => (
                        <div
                          key={att.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "0.8125rem",
                          }}
                        >
                          <span
                            style={{
                              color: "var(--text-secondary)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {att.date}
                          </span>
                          <AttendanceBadge status={att.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Results Summary */}
                <div
                  style={{
                    background: "#ffffff",
                    border: "1px solid var(--border-subtle)",
                    padding: "16px",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <h5
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "var(--text-primary)",
                      marginBottom: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Award size={16} color="#38bdf8" />
                    Academic Results ({studentResults.length})
                  </h5>
                  {studentResults.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      No exam scores entered for this student yet.
                    </p>
                  ) : (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {studentResults.slice(0, 5).map((res) => (
                        <div
                          key={res.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "0.8125rem",
                          }}
                        >
                          <span style={{ color: "var(--text-secondary)" }}>
                            {res.subject}
                          </span>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            <span
                              style={{
                                fontFamily: "var(--font-mono)",
                                fontWeight: 700,
                              }}
                            >
                              {res.marks}/100
                            </span>
                            <GradeBadge grade={res.grade} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: "0.875rem", color: "var(--text-muted)" }}>
              Type a student's name in the lookup box above to quickly inspect
              their academic profile.
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 400px), 1fr))",
          gap: "24px",
          minWidth: 0,
        }}
      >
        {/* Attendance Action Card */}
        <div
          className="pulse-card p-4"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  background: "var(--teal-light)",
                  color: "var(--teal-300)",
                }}
              >
                <CalendarCheck size={22} />
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 700,
                    color: "var(--text-primary)",
                    margin: 0,
                  }}
                >
                  Daily Attendance Tracker
                </h3>
                <p
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--text-muted)",
                    margin: "2px 0 0 0",
                  }}
                >
                  Mark students present or absent for your classes
                </p>
              </div>
            </div>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--text-secondary)",
                lineHeight: 1.6,
              }}
            >
              Log session attendance with fast status toggles. Automatically
              synchronized with student compliance records.
            </p>
          </div>

          <div style={{ marginTop: "20px" }}>
            <Link
              to="/attendance"
              className="btn-pulse-primary"
              style={{ width: "100%" }}
            >
              Launch Attendance Module <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Results Grading Action Card */}
        <div
          className="pulse-card p-4"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  padding: "12px",
                  borderRadius: "12px",
                  background: "rgba(56, 189, 248, 0.15)",
                  color: "#38bdf8",
                }}
              >
                <Award size={22} />
              </div>
              <div>
                <h3
                  style={{
                    fontSize: "1.15rem",
                    fontWeight: 700,
                    color: "#f8fafc",
                    margin: 0,
                  }}
                >
                  Exam Results & Grading
                </h3>
                <p
                  style={{
                    fontSize: "0.8125rem",
                    color: "var(--text-muted)",
                    margin: "2px 0 0 0",
                  }}
                >
                  Submit course marks with automated grade mapping (A+, A, B, C,
                  D, F)
                </p>
              </div>
            </div>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--text-secondary)",
                lineHeight: 1.6,
              }}
            >
              Enter assessment scores and calculate letter grades automatically
              based on the Spring Boot Result Service scale.
            </p>
          </div>

          <div style={{ marginTop: "20px" }}>
            <Link
              to="/results"
              className="btn-pulse-secondary"
              style={{ width: "100%" }}
            >
              Open Grading Sheets <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      <Modal
        isOpen={deleteConfirmOpen && !!selectedStudent}
        onClose={() => setDeleteConfirmOpen(false)}
        title="Delete Student Record"
      >
        <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
          Permanently delete {selectedStudent?.name}'s student record? This
          action cannot be undone.
        </p>
        <div
          className="pulse-modal-footer"
          style={{ margin: "0 -24px -24px -24px" }}
        >
          <button
            className="btn-pulse-secondary"
            onClick={() => setDeleteConfirmOpen(false)}
          >
            Cancel
          </button>
          <button className="btn-pulse-danger" onClick={handleDeleteStudent}>
            <Trash2 size={16} />
            Delete Permanently
          </button>
        </div>
      </Modal>
    </div>
  );
}
