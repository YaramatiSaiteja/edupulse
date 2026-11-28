import React, { useState, useEffect } from "react";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import {
  BarChart3,
  TrendingUp,
  CheckCircle,
  PieChart,
  Users,
  Award,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import StatCard from "../../components/ui/StatCard";
import { GradeBadge } from "../../components/ui/Badge";

export default function AdminAnalyticsPage() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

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
      console.error("Analytics load error:", err);
      setApiError(
        err.message || "Unable to retrieve data for analytics calculation.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Compute Grade Distribution
  const gradeCounts = { "A+": 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  results.forEach((r) => {
    const g = (r.grade || "").toUpperCase();
    if (gradeCounts[g] !== undefined) gradeCounts[g]++;
  });

  const totalResults = results.length || 1;
  const gradePercentages = Object.entries(gradeCounts).map(
    ([grade, count]) => ({
      grade,
      count,
      percent:
        results.length > 0 ? Math.round((count / totalResults) * 100) : 0,
    }),
  );

  // Compute Attendance Status
  const statusCounts = { PRESENT: 0, ABSENT: 0, LATE: 0, EXCUSED: 0 };
  attendance.forEach((a) => {
    const s = (a.status || "PRESENT").toUpperCase();
    if (statusCounts[s] !== undefined) statusCounts[s]++;
  });
  const totalAttendance = attendance.length || 1;

  const attendancePercentages = [
    {
      label: "Present",
      count: statusCounts.PRESENT,
      percent:
        attendance.length > 0
          ? Math.round((statusCounts.PRESENT / totalAttendance) * 100)
          : 0,
      color: "#34d399",
    },
    {
      label: "Absent",
      count: statusCounts.ABSENT,
      percent:
        attendance.length > 0
          ? Math.round((statusCounts.ABSENT / totalAttendance) * 100)
          : 0,
      color: "#f87171",
    },
    {
      label: "Late",
      count: statusCounts.LATE,
      percent:
        attendance.length > 0
          ? Math.round((statusCounts.LATE / totalAttendance) * 100)
          : 0,
      color: "#fbbf24",
    },
    {
      label: "Excused",
      count: statusCounts.EXCUSED,
      percent:
        attendance.length > 0
          ? Math.round((statusCounts.EXCUSED / totalAttendance) * 100)
          : 0,
      color: "#60a5fa",
    },
  ];

  const passCount = results.filter((r) => (Number(r.marks) || 0) >= 50).length;
  const passRate =
    results.length > 0 ? Math.round((passCount / results.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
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
          <BarChart3 size={24} color="var(--teal-300)" />
          Academic Analytics & Performance Insights
        </h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.875rem",
            marginTop: "2px",
            marginBottom: 0,
          }}
        >
          Aggregated institutional benchmarks, grade distributions, and
          attendance compliance rates.
        </p>
      </div>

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
                Analytics Alert:
              </strong>
              <div style={{ fontSize: "0.85rem", marginTop: "2px" }}>
                {apiError}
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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
          gap: "20px",
          minWidth: 0,
        }}
      >
        <StatCard
          title="Enrolled Students"
          value={loading ? "..." : students.length}
          subtitle="Registered in Student Service"
          icon={<Users size={22} />}
          color="blue"
        />
        <StatCard
          title="Overall Pass Rate"
          value={loading ? "..." : `${passRate}%`}
          subtitle={`${passCount} of ${results.length} graded exams passing`}
          icon={<CheckCircle size={22} />}
          color="emerald"
        />
        <StatCard
          title="Total Graded Submissions"
          value={loading ? "..." : results.length}
          subtitle="Exam scores recorded in Result Service"
          icon={<Award size={22} />}
          color="teal"
        />
        <StatCard
          title="Attendance Sessions"
          value={loading ? "..." : attendance.length}
          subtitle="Class attendance checks in system"
          icon={<TrendingUp size={22} />}
          color="cyan"
        />
      </div>

      {/* Analytics Charts Panels */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 440px), 1fr))",
          gap: "24px",
          minWidth: 0,
        }}
      >
        {/* Grade Distribution Bar Chart */}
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
                <Award size={18} color="var(--teal-300)" /> Grade Distribution
              </h3>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  margin: "2px 0 0 0",
                }}
              >
                Breakdown of standardized letter grades
              </p>
            </div>
          </div>

          <div
            className="card-body-custom"
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {gradePercentages.map(({ grade, count, percent }) => (
              <div key={grade}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "6px",
                    fontSize: "0.8125rem",
                  }}
                >
                  <span
                    style={{
                      fontWeight: 700,
                      color: "#f8fafc",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <GradeBadge grade={grade} /> Grade {grade}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {count} students ({percent}%)
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "var(--navy-800)",
                    borderRadius: "6px",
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
                      borderRadius: "6px",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Breakdown */}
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
                <PieChart size={18} color="#06b6d4" /> Attendance Status
                Overview
              </h3>
              <p
                style={{
                  fontSize: "0.8rem",
                  color: "var(--text-muted)",
                  margin: "2px 0 0 0",
                }}
              >
                Logged status across institutional sessions
              </p>
            </div>
          </div>

          <div
            className="card-body-custom"
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {attendancePercentages.map(({ label, count, percent, color }) => (
              <div key={label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "6px",
                    fontSize: "0.8125rem",
                  }}
                >
                  <span style={{ fontWeight: 700, color: "#f8fafc" }}>
                    {label}
                  </span>
                  <span style={{ color: "var(--text-muted)" }}>
                    {count} sessions ({percent}%)
                  </span>
                </div>
                <div
                  style={{
                    width: "100%",
                    height: "10px",
                    background: "var(--navy-800)",
                    borderRadius: "6px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      background: color,
                      borderRadius: "6px",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
