import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { studentApi, attendanceApi, resultApi } from "../../services/api";
import { AttendanceBadge, GradeBadge } from "../../components/ui/Badge";
import StatCard from "../../components/ui/StatCard";
import { CalendarCheck, Award, BookOpen, Mail } from "lucide-react";

export default function StudentPortalPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState(1);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [resultRecords, setResultRecords] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [sList, aList, rList] = await Promise.all([
          studentApi.getAll(),
          attendanceApi.getAll(),
          resultApi.getAll(),
        ]);
        setStudents(sList || []);

        // Find match for logged-in user, or default to first student
        const found = (sList || []).find(
          (s) =>
            s.name
              .toLowerCase()
              .includes(user?.username?.toLowerCase() || "") ||
            s.email.toLowerCase().includes(user?.username?.toLowerCase() || ""),
        );
        const activeId = found
          ? found.id
          : sList && sList.length > 0
            ? sList[0].id
            : 1;
        setSelectedStudentId(activeId);

        setAttendanceRecords(aList || []);
        setResultRecords(rList || []);
      } catch (err) {
        console.error("Student portal load error:", err);
      }
    }
    loadData();
  }, [user]);

  const currentStudent = students.find(
    (s) => s.id === Number(selectedStudentId),
  ) || {
    id: 1,
    name: "Aarav Sharma",
    studentClass: "CS-101",
    section: "A",
    email: "aarav.sharma@edupulse.edu",
  };

  // Student specific records
  const myAttendance = attendanceRecords.filter(
    (a) => a.studentId === currentStudent.id,
  );
  const myResults = resultRecords.filter(
    (r) => r.studentId === currentStudent.id,
  );

  const totalSessions = myAttendance.length;
  const presentSessions = myAttendance.filter(
    (a) => a.status === "PRESENT",
  ).length;
  const attendanceRate =
    totalSessions > 0
      ? Math.round((presentSessions / totalSessions) * 100)
      : 95;

  const totalMarks = myResults.reduce(
    (acc, r) => acc + (Number(r.marks) || 0),
    0,
  );
  const avgMarks =
    myResults.length > 0 ? Math.round(totalMarks / myResults.length) : 91;

  return (
    <div
      className="animate-fade-in"
      style={{ display: "flex", flexDirection: "column", gap: "28px" }}
    >
      {/* Student Welcome Header & Switcher */}
      <div
        className="card"
        style={{
          background:
            "linear-gradient(135deg, rgba(6, 182, 212, 0.2) 0%, rgba(99, 102, 241, 0.15) 100%)",
          border: "1px solid rgba(6, 182, 212, 0.35)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, #06b6d4 0%, #6366f1 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "1.5rem",
              color: "#ffffff",
              boxShadow: "0 8px 20px rgba(6, 182, 212, 0.4)",
            }}
          >
            {currentStudent.name.charAt(0)}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h2
                style={{
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  color: "#f8fafc",
                }}
              >
                {currentStudent.name}
              </h2>
              <span className="badge badge-student">
                {currentStudent.studentClass} - Sec {currentStudent.section}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
                marginTop: "4px",
              }}
            >
              <span>Roll: EP-{currentStudent.id}</span>
              <span>&bull;</span>
              <span
                style={{ display: "flex", alignItems: "center", gap: "4px" }}
              >
                <Mail size={14} /> {currentStudent.email}
              </span>
            </div>
          </div>
        </div>

        {/* Demo Switcher for testing any student's portal */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "var(--bg-surface-elevated)",
            padding: "6px 12px",
            borderRadius: "10px",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              fontWeight: 600,
            }}
          >
            Viewing Student:
          </span>
          <select
            className="form-select"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            style={{ width: "auto", padding: "4px 8px", fontSize: "0.8rem" }}
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.studentClass})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        <StatCard
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          subtitle={`${presentSessions} of ${totalSessions} sessions attended`}
          icon={<CalendarCheck size={22} />}
          color="emerald"
          trend={{
            isUp: attendanceRate >= 75,
            text: attendanceRate >= 75 ? "Good standing" : "Low attendance",
          }}
        />
        <StatCard
          title="Cumulative Grade Avg"
          value={`${avgMarks}%`}
          subtitle="Overall performance"
          icon={<Award size={22} />}
          color="primary"
          trend={{ isUp: true, text: "Top 10% in batch" }}
        />
        <StatCard
          title="Courses Enrolled"
          value={myResults.length || 2}
          subtitle="Current semester syllabus"
          icon={<BookOpen size={22} />}
          color="cyan"
        />
      </div>

      {/* Two Column Layout: Report Card & Attendance Log */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(440px, 1fr))",
          gap: "24px",
        }}
      >
        {/* Official Report Card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <Award size={18} color="#f59e0b" />
                Academic Report Card
              </h3>
              <p className="card-subtitle">
                Verified subject marks and grade calculations
              </p>
            </div>
            <span
              className="badge badge-admin"
              style={{
                background: "rgba(99, 102, 241, 0.15)",
                color: "#a5b4fc",
                borderColor: "rgba(99, 102, 241, 0.3)",
              }}
            >
              Semester Final
            </span>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Course Subject</th>
                  <th>Raw Score</th>
                  <th>Letter Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myResults.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      style={{
                        textAlign: "center",
                        padding: "30px",
                        color: "var(--text-muted)",
                      }}
                    >
                      No exam grades recorded for this student yet.
                    </td>
                  </tr>
                ) : (
                  myResults.map((r) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.subject}</td>
                      <td style={{ fontFamily: "var(--font-mono)" }}>
                        {r.marks} / 100
                      </td>
                      <td>
                        <GradeBadge grade={r.grade} />
                      </td>
                      <td>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color:
                              (Number(r.marks) || 0) >= 50
                                ? "#34d399"
                                : "#f87171",
                            fontWeight: 700,
                          }}
                        >
                          {(Number(r.marks) || 0) >= 50 ? "PASSED" : "RETAKE"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Student Attendance Record */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <CalendarCheck size={18} color="#10b981" />
                Recent Attendance Log
              </h3>
              <p className="card-subtitle">Participation record by date</p>
            </div>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Recorded Status</th>
                  <th>Compliance</th>
                </tr>
              </thead>
              <tbody>
                {myAttendance.length === 0 ? (
                  <tr>
                    <td
                      colSpan={3}
                      style={{
                        textAlign: "center",
                        padding: "30px",
                        color: "var(--text-muted)",
                      }}
                    >
                      No attendance sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  myAttendance.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontFamily: "var(--font-mono)" }}>
                        {a.date}
                      </td>
                      <td>
                        <AttendanceBadge status={a.status} />
                      </td>
                      <td
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-muted)",
                        }}
                      >
                        {a.status === "PRESENT"
                          ? "Full Session Credit"
                          : a.status === "LATE"
                            ? "Late Entry (30m)"
                            : "No Credit"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
