import React, { useState, useEffect } from "react";
import { resultApi, studentApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { GradeBadge } from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import {
  Award,
  Plus,
  Search,
  Edit2,
  Trash2,
  BookOpen,
  Filter,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function FacultyResultsPage() {
  const { showToast } = useAuth();

  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("ALL");
  const [selectedGrade, setSelectedGrade] = useState("ALL");

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingResult, setEditingResult] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // Form State
  const [formStudentId, setFormStudentId] = useState("");
  const [formSubject, setFormSubject] = useState("Data Structures");
  const [formMarks, setFormMarks] = useState(85);
  const [formError, setFormError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [rData, sData] = await Promise.all([
        resultApi.getAll(),
        studentApi.getAll(),
      ]);
      setResults(rData || []);
      setStudents(sData || []);
      if (sData && sData.length > 0 && !formStudentId) {
        setFormStudentId(sData[0].id);
      }
    } catch (err) {
      console.error("Results fetch error:", err);
      setApiError(
        err.message || "Unable to connect to Result Service (:8084).",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingResult(null);
    setFormSubject("Data Structures");
    setFormMarks(85);
    setFormError("");
    setIsFormModalOpen(true);
  };

  const openEditModal = (res) => {
    setEditingResult(res);
    setFormStudentId(res.studentId);
    setFormSubject(res.subject);
    setFormMarks(res.marks);
    setFormError("");
    setIsFormModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formStudentId) {
      setFormError("Please select a student.");
      return;
    }
    if (!formSubject.trim()) {
      setFormError("Subject name is required.");
      return;
    }
    const marksNum = Number(formMarks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 100) {
      setFormError("Marks must be a numeric score between 0 and 100.");
      return;
    }

    try {
      if (editingResult) {
        await resultApi.update(editingResult.id, {
          studentId: Number(formStudentId),
          subject: formSubject.trim(),
          marks: marksNum,
        });
        showToast("Assessment score updated successfully", "success");
      } else {
        await resultApi.create({
          studentId: Number(formStudentId),
          subject: formSubject.trim(),
          marks: marksNum,
        });
        showToast("Academic score submitted successfully", "success");
      }
      setIsFormModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to save score.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await resultApi.delete(id);
      showToast("Assessment score removed successfully", "success");
      setDeleteConfirmId(null);
      loadData();
    } catch (err) {
      showToast(err.message || "Failed to delete result record.", "error");
    }
  };

  // Map student lookup
  const studentMap = {};
  students.forEach((s) => {
    studentMap[s.id] = s;
  });

  const subjects = [
    "ALL",
    ...new Set(results.map((r) => r.subject).filter(Boolean)),
  ];

  const filtered = results.filter((r) => {
    const student = studentMap[r.studentId];
    const sName = student ? student.name.toLowerCase() : "";
    const matchesSearch =
      r.subject.toLowerCase().includes(search.toLowerCase()) ||
      sName.includes(search.toLowerCase());
    const matchesSubject =
      selectedSubject === "ALL" || r.subject === selectedSubject;
    const matchesGrade =
      selectedGrade === "ALL" ||
      (r.grade || "").toUpperCase() === selectedGrade;
    return matchesSearch && matchesSubject && matchesGrade;
  });

  // KPI Calculations
  const totalResults = results.length;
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
    totalResults > 0 ? Math.round((passCount / totalResults) * 100) : 0;
  const maxScore = validMarks.length > 0 ? Math.max(...validMarks) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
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
            <Award size={24} color="#38bdf8" />
            Results & Academic Grading
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.875rem",
              marginTop: "2px",
              marginBottom: 0,
            }}
          >
            Enter subject assessment marks, view standardized grade mappings,
            and track student performance.
          </p>
        </div>

        <button onClick={openAddModal} className="btn-pulse-primary">
          <Plus size={16} /> Enter Assessment Score
        </button>
      </div>

      {/* Backend Fallback / Offline Notice */}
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
                Result Service Notice:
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

      {/* Summary KPI Strip */}
      <div
        className="pulse-card p-3"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
          background: "var(--navy-850)",
        }}
      >
        <div style={{ padding: "8px 12px" }}>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Graded Submissions
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "var(--text-primary)",
              marginTop: "2px",
            }}
          >
            {totalResults}
          </div>
        </div>

        <div
          style={{
            padding: "8px 12px",
            borderLeft: "1px solid var(--border-subtle)",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              color: "#2dd4bf",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Institutional Average
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#2dd4bf",
              marginTop: "2px",
            }}
          >
            {avgMarks}% ({resultApi.calculateGrade(avgMarks)})
          </div>
        </div>

        <div
          style={{
            padding: "8px 12px",
            borderLeft: "1px solid var(--border-subtle)",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              color: "#34d399",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Passing Rate
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#34d399",
              marginTop: "2px",
            }}
          >
            {passRate}% ({passCount} passed)
          </div>
        </div>

        <div
          style={{
            padding: "8px 12px",
            borderLeft: "1px solid var(--border-subtle)",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              color: "#fbbf24",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Highest Score
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#fbbf24",
              marginTop: "2px",
            }}
          >
            {maxScore}/100
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="pulse-card p-3"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ position: "relative", flex: "1 1 300px" }}>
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
          <input
            type="text"
            className="form-control-pulse"
            placeholder="Search by course subject or student name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "38px" }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Filter size={16} color="var(--teal-300)" />
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Subject:
            </span>
            <select
              className="form-select-pulse"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              style={{ width: "auto", minWidth: "150px" }}
            >
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Grade:
            </span>
            <select
              className="form-select-pulse"
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              style={{ width: "auto", minWidth: "90px" }}
            >
              <option value="ALL">All</option>
              <option value="A+">A+</option>
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
              <option value="F">F</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="pulse-card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="pulse-table-container">
          <table className="pulse-table">
            <thead>
              <tr>
                <th>Entry ID</th>
                <th>Student Details</th>
                <th>Class & Sec</th>
                <th>Course / Subject</th>
                <th>Score (100)</th>
                <th>Assigned Grade</th>
                <th>Assessment Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{ textAlign: "center", padding: "40px" }}
                  >
                    <div className="pulse-spinner" />
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-muted)",
                        marginTop: "8px",
                      }}
                    >
                      Loading examination grades...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="pulse-empty-state">
                      <div className="pulse-empty-icon">
                        <Award size={28} />
                      </div>
                      <h4
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          marginBottom: "6px",
                        }}
                      >
                        No Examination Scores Found
                      </h4>
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                          maxWidth: "420px",
                          margin: "0 auto 16px auto",
                        }}
                      >
                        No assessment marks match your current filters. Click
                        below to submit an assessment score.
                      </p>
                      <button
                        onClick={openAddModal}
                        className="btn-pulse-primary btn-pulse-sm"
                      >
                        <Plus size={14} /> Enter Assessment Score
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((res) => {
                  const student = studentMap[res.studentId];
                  const isPass = Number(res.marks) >= 50;
                  return (
                    <tr key={res.id}>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.8125rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        #{res.id}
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
                              background: "rgba(56, 189, 248, 0.15)",
                              color: "#38bdf8",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: 700,
                              fontSize: "0.8125rem",
                            }}
                          >
                            {student
                              ? student.name.charAt(0).toUpperCase()
                              : "S"}
                          </div>
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                color: "var(--text-primary)",
                              }}
                            >
                              {student
                                ? student.name
                                : `Student #${res.studentId}`}
                            </div>
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              ID: #{res.studentId}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {student ? (
                          <span className="pulse-badge pulse-badge-faculty">
                            {student.studentClass} - {student.section}
                          </span>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            fontWeight: 600,
                          }}
                        >
                          <BookOpen size={15} color="var(--teal-300)" />
                          {res.subject}
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontWeight: 700,
                            fontSize: "0.95rem",
                          }}
                        >
                          {res.marks}
                        </span>
                        <span
                          style={{
                            color: "var(--text-muted)",
                            fontSize: "0.8rem",
                          }}
                        >
                          {" "}
                          / 100
                        </span>
                      </td>
                      <td>
                        <GradeBadge grade={res.grade} />
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            padding: "3px 8px",
                            borderRadius: "4px",
                            background: isPass
                              ? "rgba(16, 185, 129, 0.15)"
                              : "rgba(239, 68, 68, 0.15)",
                            color: isPass ? "#34d399" : "#f87171",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          {isPass ? "PASS" : "FAIL"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            onClick={() => openEditModal(res)}
                            className="btn-pulse-secondary btn-pulse-icon"
                            title="Edit Assessment Score"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(res.id)}
                            className="btn-pulse-danger btn-pulse-icon"
                            title="Delete Result Entry"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Assessment Score Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={
          editingResult ? "Update Assessment Score" : "Enter Assessment Score"
        }
      >
        <form onSubmit={handleSave} noValidate>
          {formError && (
            <div className="pulse-alert-error mb-3" role="alert">
              <AlertTriangle size={16} />
              <div style={{ fontSize: "0.85rem" }}>{formError}</div>
            </div>
          )}

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="res-student">
              Select Student
            </label>
            <select
              id="res-student"
              className="form-select-pulse"
              value={formStudentId}
              onChange={(e) => setFormStudentId(e.target.value)}
              required
            >
              {students.length === 0 ? (
                <option value="">No enrolled students available</option>
              ) : (
                students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.studentClass} - Sec {s.section})
                  </option>
                ))
              )}
            </select>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="res-subject">
              Course / Subject Name
            </label>
            <input
              id="res-subject"
              type="text"
              className="form-control-pulse"
              placeholder="e.g. Data Structures or Operating Systems"
              value={formSubject}
              onChange={(e) => setFormSubject(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label className="form-label-pulse" htmlFor="res-marks">
              Marks (Out of 100)
            </label>
            <input
              id="res-marks"
              type="number"
              min="0"
              max="100"
              className="form-control-pulse"
              value={formMarks}
              onChange={(e) => setFormMarks(e.target.value)}
              required
            />
            <div
              style={{
                marginTop: "8px",
                fontSize: "0.8rem",
                color: "var(--text-muted)",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span>Auto Grade Translation:</span>
              <GradeBadge grade={resultApi.calculateGrade(formMarks)} />
              <span style={{ fontSize: "0.75rem" }}>
                (
                {Number(formMarks) >= 50
                  ? "Meets passing criteria"
                  : "Below passing cutoff"}
                )
              </span>
            </div>
          </div>

          <div
            className="pulse-modal-footer"
            style={{ margin: "0 -24px -24px -24px" }}
          >
            <button
              type="button"
              className="btn-pulse-secondary"
              onClick={() => setIsFormModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-pulse-primary">
              {editingResult ? "Save Changes" : "Submit Score"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Result Deletion"
      >
        <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
          Are you sure you want to delete this examination score entry? This
          action cannot be reversed.
        </p>
        <div
          className="pulse-modal-footer"
          style={{ margin: "0 -24px -24px -24px" }}
        >
          <button
            className="btn-pulse-secondary"
            onClick={() => setDeleteConfirmId(null)}
          >
            Cancel
          </button>
          <button
            className="btn-pulse-danger"
            onClick={() => handleDelete(deleteConfirmId)}
          >
            <Trash2 size={16} />
            Delete Score
          </button>
        </div>
      </Modal>
    </div>
  );
}
