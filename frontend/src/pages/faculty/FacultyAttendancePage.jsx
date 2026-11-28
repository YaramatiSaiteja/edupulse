import React, { useState, useEffect } from "react";
import { attendanceApi, studentApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { AttendanceBadge } from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import {
  CalendarCheck,
  Plus,
  Calendar,
  Filter,
  Check,
  X,
  Clock,
  HelpCircle,
  Trash2,
  Users,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function FacultyAttendancePage() {
  const { user, showToast } = useAuth();
  const isAdmin = (user?.role || "").toUpperCase() === "ADMIN";

  const [attendanceList, setAttendanceList] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Filters
  const [selectedDate, setSelectedDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [selectedStudentFilter, setSelectedStudentFilter] = useState("ALL");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("ALL");

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formStudentId, setFormStudentId] = useState("");
  const [formDate, setFormDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [formStatus, setFormStatus] = useState("PRESENT");
  const [formError, setFormError] = useState("");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const [aData, sData] = await Promise.all([
        attendanceApi.getAll(),
        studentApi.getAll(),
      ]);
      setAttendanceList(aData || []);
      setStudents(sData || []);
      if (sData && sData.length > 0 && !formStudentId) {
        setFormStudentId(sData[0].id);
      }
    } catch (err) {
      console.error("Attendance fetch error:", err);
      setApiError(
        err.message || "Unable to connect to Attendance Service (:8083).",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!formStudentId) {
      setFormError("Please select a student.");
      return;
    }
    if (!formDate) {
      setFormError("Please select an attendance date.");
      return;
    }

    try {
      await attendanceApi.create({
        studentId: Number(formStudentId),
        date: formDate,
        status: formStatus,
      });
      showToast("Attendance logged successfully", "success");
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setFormError(err.message || "Failed to record attendance.");
    }
  };

  const handleQuickStatusChange = async (record, newStatus) => {
    try {
      await attendanceApi.update(record.id, {
        studentId: record.studentId,
        date: record.date,
        status: newStatus,
      });
      showToast(`Status updated to ${newStatus}`, "success");
      loadData();
    } catch (err) {
      showToast(err.message || "Status update failed", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await attendanceApi.delete(id);
      showToast("Attendance entry deleted successfully", "success");
      setDeleteConfirmId(null);
      loadData();
    } catch (err) {
      showToast(err.message || "Failed to delete attendance record", "error");
    }
  };

  // Helper map for student lookup
  const studentMap = {};
  students.forEach((s) => {
    studentMap[s.id] = s;
  });

  // Filtered attendance
  const filtered = attendanceList.filter((a) => {
    const matchesDate = !selectedDate || a.date === selectedDate;
    const matchesStudent =
      selectedStudentFilter === "ALL" ||
      String(a.studentId) === String(selectedStudentFilter);
    const matchesStatus =
      selectedStatusFilter === "ALL" ||
      (a.status || "").toUpperCase() === selectedStatusFilter;
    return matchesDate && matchesStudent && matchesStatus;
  });

  // Summary counts for current filtered view (or current selected date)
  const currentSet = selectedDate
    ? attendanceList.filter((a) => a.date === selectedDate)
    : attendanceList;
  const totalCount = currentSet.length;
  const presentCount = currentSet.filter((a) => a.status === "PRESENT").length;
  const absentCount = currentSet.filter((a) => a.status === "ABSENT").length;
  const lateCount = currentSet.filter((a) => a.status === "LATE").length;
  const excusedCount = currentSet.filter((a) => a.status === "EXCUSED").length;
  const rate =
    totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Header */}
      <div
        className="attendance-page-header"
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "16px",
          minWidth: 0,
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
            <CalendarCheck size={24} color="var(--teal-300)" />
            Attendance Management
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.875rem",
              marginTop: "2px",
              marginBottom: 0,
            }}
          >
            Session-by-session attendance recording, daily compliance filters,
            and status modifications.
          </p>
        </div>

        <button
          onClick={() => {
            setFormError("");
            setIsModalOpen(true);
          }}
          className="btn-pulse-primary"
        >
          <Plus size={16} /> Mark Attendance Entry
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
                Attendance Service Notice:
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

      {/* Date Summary Banner */}
      <div
        className="pulse-card p-3"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(0, 1fr))",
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
            Selected Date Records
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#f8fafc",
              marginTop: "2px",
            }}
          >
            {totalCount}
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
            Present Rate
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#34d399",
              marginTop: "2px",
            }}
          >
            {rate}% ({presentCount})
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
              color: "#f87171",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Absent
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#f87171",
              marginTop: "2px",
            }}
          >
            {absentCount}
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
            Late
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#fbbf24",
              marginTop: "2px",
            }}
          >
            {lateCount}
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
              color: "#60a5fa",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Excused
          </span>
          <div
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "#60a5fa",
              marginTop: "2px",
            }}
          >
            {excusedCount}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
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
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          {/* Date Picker */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Calendar size={16} color="var(--teal-300)" />
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Date:
            </span>
            <input
              type="date"
              className="form-control-pulse"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ width: "auto", padding: "6px 12px" }}
            />
            <button
              onClick={() =>
                setSelectedDate(new Date().toISOString().split("T")[0])
              }
              className="btn-pulse-secondary btn-pulse-sm"
              title="Set to today"
            >
              Today
            </button>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate("")}
                className="btn-pulse-secondary btn-pulse-sm"
                title="View all dates"
              >
                All Dates
              </button>
            )}
          </div>

          {/* Student Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Users size={16} color="var(--teal-300)" />
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Student:
            </span>
            <select
              className="form-select-pulse"
              value={selectedStudentFilter}
              onChange={(e) => setSelectedStudentFilter(e.target.value)}
              style={{ width: "auto", padding: "6px 12px" }}
            >
              <option value="ALL">All Enrolled Students</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.studentClass})
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Filter size={16} color="var(--teal-300)" />
            <span
              style={{
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                fontWeight: 600,
              }}
            >
              Status:
            </span>
            <select
              className="form-select-pulse"
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              style={{ width: "auto", padding: "6px 12px" }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PRESENT">PRESENT</option>
              <option value="ABSENT">ABSENT</option>
              <option value="LATE">LATE</option>
              <option value="EXCUSED">EXCUSED</option>
            </select>
          </div>
        </div>

        <div style={{ fontSize: "0.8125rem", color: "var(--text-muted)" }}>
          Showing <strong>{filtered.length}</strong> record
          {filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Attendance Records Table */}
      <div className="pulse-card" style={{ padding: 0, overflow: "hidden" }}>
        <div className="pulse-table-container">
          <table className="pulse-table">
            <thead>
              <tr>
                <th>Record ID</th>
                <th>Student Details</th>
                <th>Class & Sec</th>
                <th>Date</th>
                <th>Current Status</th>
                <th>Quick Status Toggle</th>
                {isAdmin && <th style={{ textAlign: "right" }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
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
                      Loading attendance records...
                    </div>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6}>
                    <div className="pulse-empty-state">
                      <div className="pulse-empty-icon">
                        <CalendarCheck size={28} />
                      </div>
                      <h4
                        style={{
                          fontSize: "1.1rem",
                          fontWeight: 700,
                          color: "#f8fafc",
                          marginBottom: "6px",
                        }}
                      >
                        No Attendance Records Found
                      </h4>
                      <p
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--text-muted)",
                          maxWidth: "420px",
                          margin: "0 auto 16px auto",
                        }}
                      >
                        {selectedDate
                          ? `No attendance records logged for date ${selectedDate}. Click below to mark attendance.`
                          : "No attendance records match your filter criteria."}
                      </p>
                      <button
                        onClick={() => setIsModalOpen(true)}
                        className="btn-pulse-primary btn-pulse-sm"
                      >
                        <Plus size={14} /> Log Attendance Entry
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((record) => {
                  const student = studentMap[record.studentId];
                  return (
                    <tr key={record.id}>
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.8125rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        #{record.id}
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
                            {student
                              ? student.name.charAt(0).toUpperCase()
                              : "S"}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: "#f8fafc" }}>
                              {student
                                ? student.name
                                : `Student #${record.studentId}`}
                            </div>
                            <div
                              style={{
                                fontSize: "0.75rem",
                                color: "var(--text-muted)",
                              }}
                            >
                              ID: #{record.studentId}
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
                      <td
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.8125rem",
                        }}
                      >
                        {record.date}
                      </td>
                      <td>
                        <AttendanceBadge status={record.status} />
                      </td>
                      <td>
                        <div style={{ display: "inline-flex", gap: "4px" }}>
                          <button
                            onClick={() =>
                              handleQuickStatusChange(record, "PRESENT")
                            }
                            className="btn-pulse-secondary btn-pulse-sm"
                            style={{
                              padding: "3px 8px",
                              color:
                                record.status === "PRESENT"
                                  ? "#34d399"
                                  : "var(--text-muted)",
                              border:
                                record.status === "PRESENT"
                                  ? "1px solid #34d399"
                                  : "1px solid var(--border-subtle)",
                            }}
                            title="Mark Present"
                          >
                            <Check size={12} /> Present
                          </button>
                          <button
                            onClick={() =>
                              handleQuickStatusChange(record, "ABSENT")
                            }
                            className="btn-pulse-secondary btn-pulse-sm"
                            style={{
                              padding: "3px 8px",
                              color:
                                record.status === "ABSENT"
                                  ? "#f87171"
                                  : "var(--text-muted)",
                              border:
                                record.status === "ABSENT"
                                  ? "1px solid #f87171"
                                  : "1px solid var(--border-subtle)",
                            }}
                            title="Mark Absent"
                          >
                            <X size={12} /> Absent
                          </button>
                          <button
                            onClick={() =>
                              handleQuickStatusChange(record, "LATE")
                            }
                            className="btn-pulse-secondary btn-pulse-sm"
                            style={{
                              padding: "3px 8px",
                              color:
                                record.status === "LATE"
                                  ? "#fbbf24"
                                  : "var(--text-muted)",
                              border:
                                record.status === "LATE"
                                  ? "1px solid #fbbf24"
                                  : "1px solid var(--border-subtle)",
                            }}
                            title="Mark Late"
                          >
                            <Clock size={12} /> Late
                          </button>
                          <button
                            onClick={() =>
                              handleQuickStatusChange(record, "EXCUSED")
                            }
                            className="btn-pulse-secondary btn-pulse-sm"
                            style={{
                              padding: "3px 8px",
                              color:
                                record.status === "EXCUSED"
                                  ? "#60a5fa"
                                  : "var(--text-muted)",
                              border:
                                record.status === "EXCUSED"
                                  ? "1px solid #60a5fa"
                                  : "1px solid var(--border-subtle)",
                            }}
                            title="Mark Excused"
                          >
                            <HelpCircle size={12} /> Excused
                          </button>
                        </div>
                      </td>
                      {isAdmin && (
                        <td style={{ textAlign: "right" }}>
                          <button
                            onClick={() => setDeleteConfirmId(record.id)}
                            className="btn-pulse-danger btn-pulse-icon"
                            title="Delete Attendance Entry (Admin only)"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Mark Attendance Entry"
      >
        <form onSubmit={handleCreate} noValidate>
          {formError && (
            <div className="pulse-alert-error mb-3" role="alert">
              <AlertTriangle size={16} />
              <div style={{ fontSize: "0.85rem" }}>{formError}</div>
            </div>
          )}

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="att-student">
              Select Student
            </label>
            <select
              id="att-student"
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
            <label className="form-label-pulse" htmlFor="att-date">
              Attendance Date
            </label>
            <input
              id="att-date"
              type="date"
              className="form-control-pulse"
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label className="form-label-pulse" htmlFor="att-status">
              Attendance Status
            </label>
            <select
              id="att-status"
              className="form-select-pulse"
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value)}
            >
              <option value="PRESENT">PRESENT</option>
              <option value="ABSENT">ABSENT</option>
              <option value="LATE">LATE</option>
              <option value="EXCUSED">EXCUSED</option>
            </select>
          </div>

          <div
            className="pulse-modal-footer"
            style={{ margin: "0 -24px -24px -24px" }}
          >
            <button
              type="button"
              className="btn-pulse-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-pulse-primary">
              Save Attendance Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirmId}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Attendance Record Deletion"
      >
        <p style={{ color: "var(--text-secondary)", marginBottom: "20px" }}>
          Are you sure you want to delete this attendance record? This action
          cannot be reversed.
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
            Delete Record
          </button>
        </div>
      </Modal>
    </div>
  );
}
