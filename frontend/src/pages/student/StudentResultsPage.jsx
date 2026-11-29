import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Hash,
  LayoutDashboard,
  Loader2,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { resultApi, studentApi } from "../../services/api";
import { GradeBadge, StudentPageShell } from "./StudentPageShell";
import "./student-pages.css";

const gradeOrder = ["A+", "A", "B", "C", "D", "F"];

export default function StudentResultsPage() {
  const [profile, setProfile] = useState(null);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadResultsData() {
      try {
        setLoading(true);
        setError(null);
        const [profData, resData] = await Promise.all([
          studentApi.getMe(),
          resultApi.getMe().catch(() => []),
        ]);
        if (isMounted) {
          setProfile(profData);
          setResults(Array.isArray(resData) ? resData : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load examination results.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    loadResultsData();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <StudentPageShell
        title="Academic Results & Grades"
        description="Official published course assessments, examination marks, and GPA transcript."
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "340px", gap: 14 }}>
          <Loader2 className="animate-spin" size={38} color="var(--teal-600)" />
          <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Loading grade transcript...</span>
        </div>
      </StudentPageShell>
    );
  }

  if (error || !profile) {
    return (
      <StudentPageShell
        title="Academic Results & Grades"
        description="Official published course assessments, examination marks, and GPA transcript."
      >
        <div className="pulse-alert-error" role="alert" style={{ margin: "24px 0", display: "flex", gap: 12, alignItems: "center" }}>
          <ShieldAlert size={24} />
          <div>
            <strong>Unable to access results</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>{error || "Academic marks could not be retrieved."}</p>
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

  const totalSubjects = results.length;
  const totalScore = results.reduce((sum, r) => sum + (Number(r.marks) || 0), 0);
  const averageMarks = totalSubjects > 0 ? totalScore / totalSubjects : 0;

  const gradePointsMap = { "A+": 4.0, A: 3.7, B: 3.0, C: 2.0, D: 1.0, F: 0.0 };
  const gpa =
    totalSubjects > 0
      ? results.reduce((sum, r) => sum + (gradePointsMap[r.grade] || 2.0), 0) / totalSubjects
      : 0;

  const passedCount = results.filter((r) => Number(r.marks) >= 50).length;
  const failedCount = totalSubjects - passedCount;

  const bestResult = results.length > 0
    ? [...results].sort((a, b) => Number(b.marks) - Number(a.marks))[0]
    : null;

  // Grade counts
  const distribution = gradeOrder
    .map((grade) => ({
      grade,
      count: results.filter((r) => r.grade === grade).length,
    }))
    .filter((item) => item.count > 0);
  const maxGradeCount = Math.max(1, ...distribution.map((item) => item.count));

  // Filtered by search
  const filteredResults = results.filter((r) =>
    (r.subject || "").toLowerCase().includes(search.toLowerCase().trim()),
  );

  return (
    <StudentPageShell
      title="Academic Results & Grades"
      description="Official published course assessments, examination marks, and GPA transcript."
    >
      <div className="student-page">
        {/* ============================================================
            1. Hero Banner
            ============================================================ */}
        <section className="student-welcome-hero">
          <div className="student-welcome-container">
            <div className="student-profile-lead">
              <div className="student-hero-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="student-hero-details">
                <h2>
                  Academic Transcript: {profile.name}
                  <span className="student-status-chip">
                    <Sparkles size={12} />
                    {totalSubjects === 0 ? "Enrollment Active" : gpa >= 3.5 ? "First Class with Distinction" : "In Good Standing"}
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
                    <Award size={14} color="#5eead4" /> GPA: <strong>{totalSubjects > 0 ? gpa.toFixed(2) : "N/A"} / 4.00</strong>
                  </span>
                  <span>
                    <TrendingUp size={14} color="#5eead4" /> Average: <strong>{totalSubjects > 0 ? `${averageMarks.toFixed(1)}%` : "N/A"}</strong>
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
              <span>Standard 4.0 grading scale</span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Academic Average</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(16, 185, 129, 0.12)", color: "#10b981" }}
              >
                <TrendingUp size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {totalSubjects > 0 ? `${averageMarks.toFixed(1)}%` : "N/A"}
            </div>
            <div className="student-stat-card-sub">
              <span>Mean percentage across {totalSubjects} courses</span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Course Clearance</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(6, 182, 212, 0.12)", color: "#06b6d4" }}
              >
                <CheckCircle2 size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {passedCount} / {totalSubjects}
            </div>
            <div className="student-stat-card-sub">
              <span style={{ color: failedCount > 0 ? "#dc2626" : "var(--text-muted)" }}>
                {failedCount > 0 ? `${failedCount} subject backlog pending` : "100% course clearance"}
              </span>
            </div>
          </article>

          <article className="student-stat-card">
            <div className="student-stat-card-header">
              <span className="student-stat-card-title">Highest Score</span>
              <div
                className="student-stat-card-icon"
                style={{ background: "rgba(245, 158, 11, 0.12)", color: "#f59e0b" }}
              >
                <GraduationCap size={20} />
              </div>
            </div>
            <div className="student-stat-card-value">
              {bestResult ? `${bestResult.marks}/100` : "N/A"}
            </div>
            <div className="student-stat-card-sub">
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {bestResult ? `${bestResult.subject} (${bestResult.grade})` : "Awaiting evaluations"}
              </span>
            </div>
          </article>
        </div>

        {/* ============================================================
            3. Two-Column Analytics & Grading Reference
            ============================================================ */}
        <div className="student-two-col">
          {/* Grade Distribution */}
          <section className="student-panel-card">
            <div className="student-panel-header">
              <div className="student-panel-header-title">
                <Award size={19} />
                <h3>Letter Grade Distribution</h3>
              </div>
            </div>
            <div className="student-panel-body">
              {distribution.length > 0 ? (
                <>
                  <div className="faculty-grade-chart student-grade-chart" role="img" aria-label="Grade distribution">
                    {distribution.map((item) => (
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
                  <p style={{ margin: "14px 0 0", color: "var(--text-muted)", fontSize: "0.78rem" }}>
                    Each bar represents the count of published subjects evaluated at that grade tier.
                  </p>
                </>
              ) : (
                <div className="student-empty-state">
                  <Award size={36} />
                  <h4>No Grades to Display</h4>
                  <p>Grade distribution breakdown will generate automatically when examination marks are recorded.</p>
                </div>
              )}
            </div>
          </section>

          {/* Grading System Reference */}
          <section className="student-panel-card">
            <div className="student-panel-header">
              <div className="student-panel-header-title">
                <BookOpen size={19} />
                <h3>EduPulse Grading Standard</h3>
              </div>
            </div>
            <div className="student-panel-body">
              <div className="student-scale-grid">
                <div className="student-scale-item">
                  <strong style={{ color: "var(--teal-600)" }}>A+</strong>
                  <span>90 - 100% · 4.0 GPA</span>
                </div>
                <div className="student-scale-item">
                  <strong style={{ color: "var(--teal-600)" }}>A</strong>
                  <span>80 - 89% · 3.7 GPA</span>
                </div>
                <div className="student-scale-item">
                  <strong style={{ color: "#2563eb" }}>B</strong>
                  <span>70 - 79% · 3.0 GPA</span>
                </div>
                <div className="student-scale-item">
                  <strong style={{ color: "#d97706" }}>C</strong>
                  <span>60 - 69% · 2.0 GPA</span>
                </div>
                <div className="student-scale-item">
                  <strong style={{ color: "#475569" }}>D</strong>
                  <span>50 - 59% · 1.0 GPA</span>
                </div>
                <div className="student-scale-item">
                  <strong style={{ color: "#dc2626" }}>F</strong>
                  <span>Below 50% · 0.0 GPA</span>
                </div>
              </div>

              <div style={{ marginTop: 18, padding: 14, background: "var(--bg-main)", borderRadius: "var(--radius-md)", fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text-primary)", display: "block", marginBottom: 3 }}>
                  Passing Threshold
                </strong>
                Students must score a minimum of 50 out of 100 marks (Grade D or higher) to clear each respective subject.
              </div>
            </div>
          </section>
        </div>

        {/* ============================================================
            4. Official Transcript Table
            ============================================================ */}
        <section className="student-panel-card">
          <div className="student-panel-header" style={{ flexWrap: "wrap", gap: 12 }}>
            <div className="student-panel-header-title">
              <GraduationCap size={19} />
              <h3>Official Academic Transcript</h3>
            </div>

            {totalSubjects > 0 && (
              <div style={{ position: "relative", width: "240px" }}>
                <Search
                  size={15}
                  style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}
                />
                <input
                  type="text"
                  placeholder="Filter subjects..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "7px 12px 7px 34px",
                    borderRadius: 6,
                    border: "1px solid var(--border-medium)",
                    fontSize: "0.82rem",
                    outline: "none",
                  }}
                />
              </div>
            )}
          </div>

          <div className="pulse-table-container">
            {filteredResults.length > 0 ? (
              <>
                <table className="pulse-table">
                  <thead>
                    <tr>
                      <th>Course Subject</th>
                      <th>Max Marks</th>
                      <th>Marks Awarded</th>
                      <th>Grade Letter</th>
                      <th>Grade Points</th>
                      <th>Result Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResults.map((result) => {
                      const isPass = Number(result.marks) >= 50;
                      return (
                        <tr key={result.id || result.subject}>
                          <td style={{ color: "var(--text-primary)", fontWeight: 700 }}>
                            {result.subject}
                          </td>
                          <td style={{ color: "var(--text-muted)" }}>100</td>
                          <td style={{ color: "var(--text-primary)", fontWeight: 750, fontSize: "0.95rem" }}>
                            {result.marks}
                          </td>
                          <td>
                            <GradeBadge grade={result.grade} />
                          </td>
                          <td style={{ fontWeight: 650, color: "var(--text-secondary)" }}>
                            {gradePointsMap[result.grade] ? gradePointsMap[result.grade].toFixed(1) : "2.0"} / 4.0
                          </td>
                          <td>
                            <span
                              className={`student-status ${!isPass ? "absent" : ""}`}
                            >
                              {isPass ? "Passed" : "Backlog"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                <div className="student-transcript-summary">
                  <div>
                    <span>Total Evaluated Subjects: <strong>{totalSubjects}</strong></span>
                    <span style={{ margin: "0 14px", color: "var(--border-medium)" }}>|</span>
                    <span>Passed: <strong style={{ color: "var(--teal-600)" }}>{passedCount}</strong></span>
                    {failedCount > 0 && (
                      <>
                        <span style={{ margin: "0 14px", color: "var(--border-medium)" }}>|</span>
                        <span>Failed: <strong style={{ color: "#dc2626" }}>{failedCount}</strong></span>
                      </>
                    )}
                  </div>
                  <div>
                    Cumulative GPA: <strong style={{ color: "var(--teal-600)" }}>{gpa.toFixed(2)}</strong> (Average: {averageMarks.toFixed(1)}%)
                  </div>
                </div>
              </>
            ) : (
              <div className="student-empty-state">
                <GraduationCap size={40} />
                <h4>No Examination Results Published</h4>
                <p>
                  {search
                    ? `No course marks found matching "${search}".`
                    : "Published examination results and official subject grades will appear here as faculty evaluates them."}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </StudentPageShell>
  );
}
