import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import StatCard from "../../components/ui/StatCard";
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
} from "lucide-react";
import { Link } from "react-router-dom";

export default function FacultyDashboardPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Student Quick Lookup State
  const [lookupQuery, setLookupQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);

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

  const todayStr = new Date().toISOString().split("T")[0];
  const todayAttendance = attendance.filter((a) => a.date === todayStr);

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
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Welcome Banner */}
      <div
        className="pulse-card p-4"
        style={{
          background:
            "linear-gradient(135deg, rgba(14, 25, 53, 0.95) 0%, rgba(20, 184, 166, 0.15) 100%)",
          border: "1px solid var(--border-medium)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div>
          <span
            style={{
              fontSize: "0.8125rem",
              color: "var(--teal-300)",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Faculty Workspace & Academic Operations
          </span>
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: 800,
              color: "#f8fafc",
              marginTop: "4px",
              margin: 0,
            }}
          >
            Instructor Workspace: {user?.username || "Faculty Instructor"}
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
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
              <strong style={{ fontSize: "0.9rem", color: "#ffffff" }}>
                Backend Service Notice:
              </strong>
              <div style={{ fontSize: "0.85rem", marginTop: "2px" }}>
                {apiError}
              </div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "rgba(255, 255, 255, 0.7)",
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
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
          gap: "20px",
          minWidth: 0,
        }}
      >
        <StatCard
          title="Assigned Students"
          value={loading ? "..." : students.length}
          subtitle="Enrolled in active courses"
          icon={<Users size={22} />}
          color="teal"
        />
        <StatCard
          title="Attendance Logged Today"
          value={loading ? "..." : todayAttendance.length}
          subtitle={`Records on ${todayStr}`}
          icon={<CalendarCheck size={22} />}
          color="emerald"
        />
        <StatCard
          title="Graded Exam Scores"
          value={loading ? "..." : results.length}
          subtitle="Assessment grades submitted"
          icon={<Award size={22} />}
          color="blue"
        />
      </div>

      {/* Authorized Student Lookup Module */}
      <div className="pulse-card">
        <div className="card-header-custom">
          <div>
            <h3
              style={{
                fontSize: "1.15rem",
                fontWeight: 700,
                color: "#f8fafc",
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
                background: "var(--navy-800)",
                border: "1px solid var(--border-medium)",
                borderRadius: "var(--radius-lg)",
                padding: "20px",
              }}
            >
              <div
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
                  style={{ display: "flex", alignItems: "center", gap: "14px" }}
                >
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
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
                  <div>
                    <h4
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 800,
                        color: "#f8fafc",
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

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="btn-pulse-secondary btn-pulse-sm"
                >
                  Clear Selection
                </button>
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
                    background: "var(--navy-900)",
                    padding: "16px",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <h5
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#f8fafc",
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
                    background: "var(--navy-900)",
                    padding: "16px",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <h5
                    style={{
                      fontSize: "0.9rem",
                      fontWeight: 700,
                      color: "#f8fafc",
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
                    color: "#f8fafc",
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
                  Mark Present, Absent, Late, or Excused for your classes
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
    </div>
  );
}
