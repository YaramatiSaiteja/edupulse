import React, { useState, useEffect } from "react";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Modal from "../../components/ui/Modal";
import { GradeBadge, AttendanceBadge } from "../../components/ui/Badge";
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  Filter,
  AlertTriangle,
  RotateCcw,
  Eye,
  CalendarCheck,
  Award,
  CheckCircle2,
} from "lucide-react";

function accountActivationStatus(student) {
  if (typeof student?.isActivated === "boolean") {
    return student.isActivated ? "activated" : "pending";
  }
  return "unknown";
}

function suggestUsername(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ".")
    .replace(/^\.+|\.+$/g, "");
}

export default function AdminStudentsPage() {
  const { user, showToast } = useAuth();
  const canDeleteStudent = ["ADMIN", "FACULTY"].includes(
    (user?.role || "").toUpperCase(),
  );

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("ALL");

  // Modals state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [detailsStudent, setDetailsStudent] = useState(null);
  const [detailsAttendance, setDetailsAttendance] = useState([]);
  const [detailsResults, setDetailsResults] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    rollNumber: "",
    department: "",
    year: "",
    username: "",
  });
  const [usernameManuallyEdited, setUsernameManuallyEdited] = useState(false);
  const [formError, setFormError] = useState("");

  const loadStudents = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const data = await studentApi.getAll();
      setStudents(data || []);
    } catch (err) {
      console.error("Failed to load students:", err);
      setApiError(
        err.message ||
          "Unable to load student roster from Student Service (:8082).",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  const openAddModal = () => {
    setEditingStudent(null);
    setUsernameManuallyEdited(false);
    setFormData({
      name: "",
      rollNumber: "",
      department: "",
      year: "",
      username: "",
    });
    setFormError("");
    setIsFormModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingStudent(student);
    setUsernameManuallyEdited(false);
    setFormData({
      name: student.name,
      rollNumber: student.rollNumber || "",
      department: student.department || "",
      year: student.year || "",
      username: student.username || "",
    });
    setFormError("");
    setIsFormModalOpen(true);
  };

  const openDetailsModal = async (student) => {
    setDetailsStudent(student);
    setDetailsLoading(true);
    try {
      const [att, res] = await Promise.all([
        attendanceApi.getAll(student.id),
        resultApi.getAll(student.id),
      ]);
      setDetailsAttendance(att || []);
      setDetailsResults(res || []);
    } catch (err) {
      console.warn("Error loading student details sub-records:", err);
      setDetailsAttendance([]);
      setDetailsResults([]);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim()) {
      setFormError("Student full name is required.");
      return;
    }
    if (!formData.rollNumber.trim()) {
      setFormError("Roll number is required.");
      return;
    }
    if (!formData.department.trim()) {
      setFormError("Department is required.");
      return;
    }
    if (
      !formData.year ||
      !Number.isInteger(Number(formData.year)) ||
      Number(formData.year) < 1
    ) {
      setFormError("A valid year is required.");
      return;
    }
    if (!formData.username.trim()) {
      setFormError("Username is required.");
      return;
    }

    try {
      const studentData = {
        name: formData.name.trim(),
        rollNumber: formData.rollNumber.trim(),
        department: formData.department.trim(),
        year: Number(formData.year),
        username: formData.username.trim(),
      };
      if (editingStudent) {
        await studentApi.update(editingStudent.id, studentData);
        showToast("Student profile updated successfully", "success");
      } else {
        await studentApi.create(studentData);
        showToast(
          "Student added. Share the username to activate the account.",
          "success",
        );
      }
      setIsFormModalOpen(false);
      loadStudents();
    } catch (err) {
      setFormError(err.message || "Operation failed.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await studentApi.delete(id);
      showToast("Student record deleted successfully", "success");
      setDeleteConfirmId(null);
      loadStudents();
    } catch (err) {
      showToast(err.message || "Failed to delete student.", "error");
    }
  };

  // Filter logic
  const classes = [
    "ALL",
    ...new Set(students.map((s) => s.department).filter(Boolean)),
  ];

  const filtered = students.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.username?.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(search.toLowerCase()) ||
      s.department?.toLowerCase().includes(search.toLowerCase()) ||
      String(s.id) === search.trim();
    const matchesClass =
      selectedClass === "ALL" || s.department === selectedClass;
    return matchesSearch && matchesClass;
  });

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
              color: "var(--text-primary)",
              margin: 0,
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <Users size={24} color="var(--teal-300)" />
            Student Management & Directory
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.875rem",
              marginTop: "2px",
              marginBottom: 0,
            }}
          >
            Inspect student profiles, maintain enrollment registers, and manage
            academic class rosters.
          </p>
        </div>

        <button onClick={openAddModal} className="btn-pulse-primary">
          <Plus size={16} /> Enroll New Student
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
                Student Service Offline:
              </strong>
              <div style={{ fontSize: "0.85rem", marginTop: "2px" }}>
                {apiError}
              </div>
            </div>
          </div>
          <button
            onClick={loadStudents}
            className="btn-pulse-secondary btn-pulse-sm"
            style={{ gap: "6px" }}
          >
            <RotateCcw size={14} /> Retry
          </button>
        </div>
      )}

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
        <div style={{ position: "relative", flex: "1 1 320px" }}>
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
            placeholder="Search by name, username, roll number, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "38px" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Filter size={16} color="var(--teal-300)" />
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Department:
            </span>
          </div>
          <select
            className="form-select-pulse"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            style={{ width: "auto", minWidth: "130px" }}
          >
            {classes.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="pulse-card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="pulse-table-container">
          <table className="pulse-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Student Name</th>
                <th>Username</th>
                <th>Roll Number</th>
                <th>Department</th>
                <th>Year</th>
                <th>Account</th>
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
                      Fetching students from backend...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="pulse-empty-state">
                      <div className="pulse-empty-icon">
                        <Users size={28} />
                      </div>
                      <h4
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "var(--text-primary)",
                          marginBottom: "6px",
                        }}
                      >
                        No Students Found
                      </h4>
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                          maxWidth: "400px",
                          margin: "0 auto 16px auto",
                        }}
                      >
                        {search || selectedClass !== "ALL"
                          ? "No student records match your current search and filter criteria."
                          : "No students are currently registered in the database."}
                      </p>
                      <button
                        onClick={openAddModal}
                        className="btn-pulse-primary btn-pulse-sm"
                      >
                        <Plus size={14} /> Enroll Student Now
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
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
                          gap: "12px",
                        }}
                      >
                        <div
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            background: "var(--teal-light)",
                            color: "var(--teal-300)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "0.875rem",
                          }}
                        >
                          {s.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div
                            style={{
                              fontWeight: 600,
                              color: "var(--text-primary)",
                            }}
                          >
                            {s.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{s.username}</strong>
                    </td>
                    <td>
                      {s.rollNumber}
                    </td>
                    <td>
                      <span className="pulse-badge pulse-badge-faculty">
                        {s.department}
                      </span>
                    </td>
                    <td>
                      {s.year}
                    </td>
                    <td>
                      {accountActivationStatus(s) === "activated" ? (
                        <span className="pulse-badge pulse-badge-present">
                          <CheckCircle2 size={12} /> Activated
                        </span>
                      ) : accountActivationStatus(s) === "pending" ? (
                        <span className="pulse-badge pulse-badge-late">
                          Awaiting registration
                        </span>
                      ) : (
                        <span className="pulse-badge">Status unavailable</span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <button
                          onClick={() => openDetailsModal(s)}
                          className="btn-pulse-secondary btn-pulse-icon"
                          title="View Student Details & Records"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEditModal(s)}
                          className="btn-pulse-secondary btn-pulse-icon"
                          title="Edit Student"
                        >
                          <Edit2 size={15} />
                        </button>
                        {canDeleteStudent ? (
                          <button
                            onClick={() => setDeleteConfirmId(s.id)}
                            className="btn-pulse-danger btn-pulse-icon"
                            title="Delete Student Record"
                          >
                            <Trash2 size={15} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        title={
          editingStudent
            ? `Edit Student: ${editingStudent.name}`
            : "Enroll New Student"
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
            <label className="form-label-pulse" htmlFor="name">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              className="form-control-pulse"
              placeholder="e.g. Aarav Sharma"
              value={formData.name}
              onChange={(e) => {
                const name = e.target.value;
                setFormData((current) => ({
                  ...current,
                  name,
                  username:
                    editingStudent || usernameManuallyEdited
                      ? current.username
                      : suggestUsername(name),
                }));
              }}
              required
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
              marginBottom: "16px",
            }}
          >
            <div>
              <label className="form-label-pulse" htmlFor="rollNumber">
                Roll Number
              </label>
              <input
                id="rollNumber"
                type="text"
                className="form-control-pulse"
                placeholder="e.g. 24CS018"
                value={formData.rollNumber}
                onChange={(e) =>
                  setFormData({ ...formData, rollNumber: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label className="form-label-pulse" htmlFor="department">
                Department
              </label>
              <input
                id="department"
                type="text"
                className="form-control-pulse"
                placeholder="e.g. Computer Science"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
                required
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
              marginBottom: "24px",
            }}
          >
            <div>
              <label className="form-label-pulse" htmlFor="year">
                Year
              </label>
              <input
                id="year"
                type="number"
                min="1"
                step="1"
                className="form-control-pulse"
                placeholder="e.g. 2"
                value={formData.year}
                onChange={(e) =>
                  setFormData({ ...formData, year: e.target.value })
                }
                required
              />
            </div>
            <div>
              <label className="form-label-pulse" htmlFor="student-username">
                Username
              </label>
              <input
                id="student-username"
                type="text"
                className="form-control-pulse"
                placeholder="Unique student username"
                value={formData.username}
                onChange={(e) => {
                  setUsernameManuallyEdited(true);
                  setFormData((current) => ({
                    ...current,
                    username: e.target.value,
                  }));
                }}
                readOnly={!!editingStudent}
                required
              />
              {editingStudent && (
                <p className="auth-note" style={{ marginTop: "6px" }}>
                  Username cannot be changed after creation.
                </p>
              )}
              {!editingStudent && (
                <p className="auth-note" style={{ margin: "6px 0 0" }}>
                  Suggested from the name; change it if the username is already
                  in use.
                </p>
              )}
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
              {editingStudent ? null : <Plus size={16} />}
              {editingStudent ? "Save Changes" : "Enroll Student"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Comprehensive Student Details Modal */}
      <Modal
        isOpen={!!detailsStudent}
        onClose={() => setDetailsStudent(null)}
        title={detailsStudent ? `Student File: ${detailsStudent.name}` : ""}
        maxWidth="680px"
      >
        {detailsStudent && (
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  width: "52px",
                  height: "52px",
                  borderRadius: "12px",
                  background: "var(--teal-light)",
                  color: "var(--teal-300)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "1.4rem",
                }}
              >
                {detailsStudent.name.charAt(0)}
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
                  {detailsStudent.name}
                </h4>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                    marginTop: "2px",
                  }}
                >
                  Student ID: #{detailsStudent.id} &bull; Roll Number:{" "}
                  <strong style={{ color: "var(--teal-300)" }}>
                    {detailsStudent.rollNumber}
                  </strong>{" "}
                  &bull; Username: {detailsStudent.username}
                  <br />
                  Department: {detailsStudent.department} &bull; Year:{" "}
                  {detailsStudent.year} &bull; Account:{" "}
                  {detailsStudent.isActivated ? "Activated" : "Not activated"}
                </div>
              </div>
            </div>

            {detailsLoading ? (
              <div style={{ textAlign: "center", padding: "30px" }}>
                <div className="pulse-spinner" />
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "20px",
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
                    Attendance Logs ({detailsAttendance.length})
                  </h5>
                  {detailsAttendance.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      No attendance entries recorded for this student.
                    </p>
                  ) : (
                    <div
                      style={{
                        maxHeight: "160px",
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {detailsAttendance.map((a) => (
                        <div
                          key={a.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "0.8125rem",
                            padding: "4px 0",
                            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                          }}
                        >
                          <span
                            style={{
                              color: "var(--text-secondary)",
                              fontFamily: "var(--font-mono)",
                            }}
                          >
                            {a.date}
                          </span>
                          <AttendanceBadge status={a.status} />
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
                    Academic Exam Scores ({detailsResults.length})
                  </h5>
                  {detailsResults.length === 0 ? (
                    <p
                      style={{
                        fontSize: "0.8125rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      No exam marks recorded for this student.
                    </p>
                  ) : (
                    <div
                      style={{
                        maxHeight: "160px",
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      {detailsResults.map((r) => (
                        <div
                          key={r.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: "0.8125rem",
                            padding: "4px 0",
                            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                          }}
                        >
                          <span
                            style={{
                              color: "var(--text-secondary)",
                              fontWeight: 600,
                            }}
                          >
                            {r.subject}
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
                              {r.marks} / 100
                            </span>
                            <GradeBadge grade={r.grade} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div
              className="pulse-modal-footer"
              style={{ margin: "20px -24px -24px -24px" }}
            >
              <button
                type="button"
                className="btn-pulse-secondary"
                onClick={() => setDetailsStudent(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Student Deletion"
      >
        <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
          Are you sure you want to permanently delete this student record? This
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
            Delete Permanently
          </button>
        </div>
      </Modal>
    </div>
  );
}
