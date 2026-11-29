import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import StatCard from "../../components/ui/StatCard";
import { GradeBadge } from "../../components/ui/Badge";
import {
  Users,
  GraduationCap,
  CalendarCheck,
  Award,
  Plus,
  Server,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [sData, aData, rData] = await Promise.all([
        studentApi.getAll(),
        attendanceApi.getAll(),
        resultApi.getAll(),
      ]);
      setStudents(sData || []);
      setAttendance(aData || []);
      setResults(rData || []);
    } catch (err) {
      console.error("Admin dashboard data fetch error:", err);
      setApiError(
        err.message ||
          "Unable to connect to the backend microservices cluster.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute live summaries
  const totalStudents = students.length;
  const presentCount = attendance.filter(
    (a) => (a.status || "").toUpperCase() === "PRESENT",
  ).length;
  const attendanceRate =
    attendance.length > 0
      ? Math.round((presentCount / attendance.length) * 100)
      : 0;

  const validMarks = results
    .map((r) => Number(r.marks))
    .filter((m) => !isNaN(m));
  const avgMarks =
    validMarks.length > 0
      ? Math.round(
          validMarks.reduce((acc, curr) => acc + curr, 0) / validMarks.length,
        )
      : 0;

  const passCount = results.filter((r) => Number(r.marks) >= 50).length;
  const passRate =
    results.length > 0 ? Math.round((passCount / results.length) * 100) : 0;

  // Grade Counts
  const gradeCounts = { "A+": 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  results.forEach((r) => {
    const g = (r.grade || "").toUpperCase();
    if (gradeCounts[g] !== undefined) gradeCounts[g]++;
  });

  // Services info
  const services = [
    { name: "API Gateway", port: "8080", route: "/api/**", status: "Active" },
    {
      name: "Auth Service",
      port: "8081",
      route: "/api/auth/**",
      status: "Active",
    },
    {
      name: "Student Service",
      port: "8082",
      route: "/api/students/**",
      status: "Active",
    },
    {
      name: "Attendance Service",
      port: "8083",
      route: "/api/attendance/**",
      status: "Active",
    },
    {
      name: "Result Service",
      port: "8084",
      route: "/api/results/**",
      status: "Active",
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Welcome Banner */}
      <div
        className="pulse-card p-4 dashboard-welcome"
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
            className="dashboard-welcome-kicker"
            style={{
              fontSize: "0.8125rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            System Administration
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
            Welcome back, {user?.username || "Administrator"}
          </h2>
          <p
            className="dashboard-welcome-description"
            style={{
              fontSize: "0.875rem",
              marginTop: "6px",
              marginBottom: 0,
            }}
          >
            Real-time administrative operations, student registers, and academic
            metrics.
          </p>
        </div>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Link to="/students" className="btn-pulse-primary">
            <Plus size={16} /> Manage Students
          </Link>
          <Link to="/attendance" className="btn-pulse-secondary">
            <CalendarCheck size={16} /> Attendance Manager
          </Link>
          <Link to="/results" className="btn-pulse-secondary">
            <Award size={16} /> Results & Grades
          </Link>
        </div>
      </div>

      {/* Backend Offline / Error Fallback Notice */}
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
                Ensure Spring Boot services are running on port 8080 (API
                Gateway). Data will populate dynamically upon connection.
              </div>
            </div>
          </div>
          <button
            onClick={loadData}
            className="btn-pulse-secondary btn-pulse-sm"
            style={{ gap: "6px" }}
          >
            <RotateCcw size={14} /> Retry Connection
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
          gap: "20px",
          minWidth: 0,
        }}
      >
        <StatCard
          title="Total Students"
          value={loading ? "..." : totalStudents}
          subtitle="Enrolled student records"
          icon={<Users size={22} />}
          color="teal"
          trend={{ isUp: true, text: "Active Roster" }}
        />
        <StatCard
          title="Attendance Rate"
          value={loading ? "..." : `${attendanceRate}%`}
          subtitle={`${attendance.length} total sessions recorded`}
          icon={<CalendarCheck size={22} />}
          color="emerald"
          trend={{
            isUp: attendanceRate >= 75,
            text: `${presentCount} present logs`,
          }}
        />
        <StatCard
          title="Graded Exam Scores"
          value={loading ? "..." : results.length}
          subtitle="Subject marks entered"
          icon={<Award size={22} />}
          color="blue"
          trend={{ isUp: true, text: `${passRate}% pass rate` }}
        />
        <StatCard
          title="Average Score"
          value={loading ? "..." : `${avgMarks}%`}
          subtitle="Institutional grade benchmark"
          icon={<GraduationCap size={22} />}
          color="amber"
          trend={{ isUp: avgMarks >= 60, text: "Institutional Avg" }}
        />
      </div>

      {/* Two Column Grid: Microservices Status & Recent Students */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
          gap: "24px",
          minWidth: 0,
        }}
      >
        {/* Backend Microservices Cluster Status */}
        <div className="pulse-card">
          <div className="card-header-custom">
            <div>
              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  color: "#f8fafc",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Server size={18} color="var(--teal-300)" />
                Microservices Topology
              </h3>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  margin: "2px 0 0 0",
                }}
              >
                Spring Cloud Gateway architecture & service routes
              </p>
            </div>
            <span className="pulse-badge pulse-badge-faculty">
              <Activity size={12} /> Live Architecture
            </span>
          </div>

          <div
            className="card-body-custom"
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {services.map((svc) => (
              <div
                key={svc.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 16px",
                  background: "var(--navy-800)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <CheckCircle2 size={16} color="#34d399" />
                  <div>
                    <span
                      style={{
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        color: "#f8fafc",
                      }}
                    >
                      {svc.name}
                    </span>
                    <span
                      style={{
                        fontSize: "0.75rem",
                        color: "var(--text-muted)",
                        marginLeft: "8px",
                      }}
                    >
                      Port :{svc.port} &bull; {svc.route}
                    </span>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "var(--teal-300)",
                  }}
                >
                  REGISTERED
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Distribution & Quick Summary */}
        <div className="pulse-card">
          <div className="card-header-custom">
            <div>
              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  color: "#f8fafc",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Award size={18} color="#38bdf8" />
                Examination Grade Distribution
              </h3>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  margin: "2px 0 0 0",
                }}
              >
                Breakdown of student grades mapped across all courses
              </p>
            </div>
            <Link to="/results" className="btn-pulse-outline-teal btn-pulse-sm">
              View Results
            </Link>
          </div>

          <div className="card-body-custom">
            {results.length === 0 ? (
              <div
                className="pulse-empty-state"
                style={{ padding: "24px 12px" }}
              >
                <div
                  className="pulse-empty-icon"
                  style={{ width: "48px", height: "48px", marginBottom: "8px" }}
                >
                  <Award size={20} />
                </div>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                    margin: 0,
                  }}
                >
                  No examination results recorded yet.
                </p>
                <Link
                  to="/results"
                  className="btn-pulse-primary btn-pulse-sm mt-3"
                >
                  <Plus size={14} /> Enter First Result
                </Link>
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {Object.entries(gradeCounts).map(([grade, count]) => {
                  const percent =
                    results.length > 0
                      ? Math.round((count / results.length) * 100)
                      : 0;
                  return (
                    <div key={grade}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "4px",
                          fontSize: "0.8125rem",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: 700,
                            color: "var(--text-primary)",
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <GradeBadge grade={grade} /> Grade {grade}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}>
                          {count} results ({percent}%)
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "8px",
                          background: "var(--navy-800)",
                          borderRadius: "4px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${percent}%`,
                            height: "100%",
                            background: grade.startsWith("A")
                              ? "#2dd4bf"
                              : grade === "B"
                                ? "#38bdf8"
                                : grade === "C"
                                  ? "#fbbf24"
                                  : "#f87171",
                            borderRadius: "4px",
                            transition: "width 0.4s ease",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Students Table Section */}
      <div className="pulse-card">
        <div className="card-header-custom">
          <div>
            <h3
              style={{
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#f8fafc",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Users size={18} color="var(--teal-300)" />
              Recent Student Enrollments
            </h3>
            <p
              style={{
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                margin: "2px 0 0 0",
              }}
            >
              Latest active records in the Student Service registry
            </p>
          </div>
          <Link to="/students" className="btn-pulse-outline-teal btn-pulse-sm">
            View All Students <ArrowRight size={14} />
          </Link>
        </div>

        <div className="pulse-table-container">
          <table className="pulse-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Section</th>
                <th>Email Contact</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{ textAlign: "center", padding: "36px" }}
                  >
                    <div className="pulse-spinner" />
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                        marginTop: "8px",
                      }}
                    >
                      Loading student roster...
                    </div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      padding: "36px",
                      color: "var(--text-muted)",
                    }}
                  >
                    No student records found in the registry.
                  </td>
                </tr>
              ) : (
                students.slice(0, 5).map((s) => (
                  <tr key={s.id}>
                    <td
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.8125rem",
                        color: "var(--text-muted)",
                      }}
                    >
                      #{s.id}
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            width: "32px",
                            height: "32px",
                            borderRadius: "8px",
                            background: "var(--teal-light)",
                            color: "var(--teal-300)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "0.8125rem",
                          }}
                        >
                          {(s.name || "S").charAt(0).toUpperCase()}
                        </div>
                        <span
                          style={{
                            fontWeight: 600,
                            color: "var(--text-primary)",
                          }}
                        >
                          {s.name}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="pulse-badge pulse-badge-faculty">
                        {s.studentClass}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontWeight: 600,
                          color: "var(--text-secondary)",
                        }}
                      >
                        Sec {s.section}
                      </span>
                    </td>
                    <td
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.8125rem",
                      }}
                    >
                      {s.email}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        to="/students"
                        className="btn-pulse-secondary btn-pulse-sm"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
