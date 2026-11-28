import React, { useState } from "react";
import {
  UserCheck,
  Mail,
  BookOpen,
  Plus,
  Search,
  Building,
} from "lucide-react";
import Modal from "../../components/ui/Modal";
import { useAuth } from "../../context/AuthContext";

const INITIAL_FACULTY = [
  {
    id: 1,
    name: "Dr. Vikram Seth",
    department: "Computer Science",
    specialization: "Algorithms & AI",
    email: "v.seth@edupulse.edu",
    courses: ["CS-101 Data Structures", "CS-402 AI"],
  },
  {
    id: 2,
    name: "Prof. Sunita Reddy",
    department: "Software Engineering",
    specialization: "Distributed Systems & Cloud",
    email: "s.reddy@edupulse.edu",
    courses: ["CS-102 OS", "CS-301 Cloud Arch"],
  },
  {
    id: 3,
    name: "Dr. Rajesh Kulkarni",
    department: "Electrical Engineering",
    specialization: "Embedded VLSI & IoT",
    email: "r.kulkarni@edupulse.edu",
    courses: ["EE-201 Digital Circuits"],
  },
  {
    id: 4,
    name: "Dr. Meenakshi Sundaram",
    department: "Data Science",
    specialization: "Big Data & ML",
    email: "m.sundaram@edupulse.edu",
    courses: ["DS-204 Machine Learning"],
  },
  {
    id: 5,
    name: "Prof. Arvind Ghosh",
    department: "Information Systems",
    specialization: "Database Engines & Security",
    email: "a.ghosh@edupulse.edu",
    courses: ["IS-202 Database Systems"],
  },
];

export default function AdminFacultyPage() {
  const [facultyList, setFacultyList] = useState(INITIAL_FACULTY);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFaculty, setNewFaculty] = useState({
    name: "",
    department: "Computer Science",
    specialization: "",
    email: "",
    courses: "",
  });
  const { showToast } = useAuth();

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newFaculty.name.trim() || !newFaculty.email.trim()) {
      showToast("Name and email are required", "error");
      return;
    }
    const created = {
      id: Date.now(),
      ...newFaculty,
      courses: newFaculty.courses
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    };
    setFacultyList([created, ...facultyList]);
    setIsModalOpen(false);
    showToast("Faculty member added to directory", "success");
  };

  const filtered = facultyList.filter(
    (f) =>
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.department.toLowerCase().includes(search.toLowerCase()) ||
      f.specialization.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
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
            <UserCheck size={24} color="var(--teal-300)" />
            Faculty & Instructors Directory
          </h2>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.875rem",
              marginTop: "2px",
              marginBottom: 0,
            }}
          >
            Academic departmental faculty, teaching assignments, and contact
            channels.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-pulse-primary"
        >
          <Plus size={16} /> Add Faculty Member
        </button>
      </div>

      <div className="pulse-card p-3">
        <div style={{ position: "relative", maxWidth: "400px" }}>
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
            placeholder="Search faculty by name, department, or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: "38px" }}
          />
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        {filtered.map((f) => (
          <div
            key={f.id}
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
                  alignItems: "flex-start",
                  gap: "14px",
                  marginBottom: "16px",
                }}
              >
                <div
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "12px",
                    background: "var(--teal-light)",
                    border: "1px solid var(--border-teal)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "1.1rem",
                    color: "var(--teal-300)",
                  }}
                >
                  {f.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <h3
                    style={{
                      fontSize: "1.05rem",
                      fontWeight: 700,
                      color: "#f8fafc",
                      margin: 0,
                    }}
                  >
                    {f.name}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      color: "var(--text-secondary)",
                      fontSize: "0.8rem",
                      marginTop: "2px",
                    }}
                  >
                    <Building size={14} color="var(--teal-300)" />
                    {f.department}
                  </div>
                </div>
              </div>

              <div
                style={{
                  background: "var(--navy-800)",
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  marginBottom: "14px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    fontWeight: 600,
                    textTransform: "uppercase",
                  }}
                >
                  Specialization:
                </div>
                <div
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 600,
                    color: "#f8fafc",
                    marginTop: "2px",
                  }}
                >
                  {f.specialization}
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "var(--text-muted)",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    marginBottom: "6px",
                  }}
                >
                  Assigned Courses:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {f.courses?.map((c, idx) => (
                    <span
                      key={idx}
                      className="pulse-badge pulse-badge-faculty"
                      style={{ fontSize: "0.7rem" }}
                    >
                      <BookOpen size={10} /> {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: "20px",
                paddingTop: "14px",
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "var(--text-secondary)",
                  fontSize: "0.8125rem",
                }}
              >
                <Mail size={14} color="var(--text-muted)" />
                {f.email}
              </div>
              <a
                href={`mailto:${f.email}`}
                className="btn-pulse-secondary btn-pulse-sm"
              >
                Contact
              </a>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Faculty Member"
      >
        <form onSubmit={handleAdd}>
          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="fac-name">
              Full Name with Title
            </label>
            <input
              id="fac-name"
              type="text"
              className="form-control-pulse"
              placeholder="e.g. Dr. Jane Doe"
              value={newFaculty.name}
              onChange={(e) =>
                setNewFaculty({ ...newFaculty, name: e.target.value })
              }
              required
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="fac-dept">
              Department
            </label>
            <select
              id="fac-dept"
              className="form-select-pulse"
              value={newFaculty.department}
              onChange={(e) =>
                setNewFaculty({ ...newFaculty, department: e.target.value })
              }
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Software Engineering">Software Engineering</option>
              <option value="Electrical Engineering">
                Electrical Engineering
              </option>
              <option value="Data Science">Data Science</option>
              <option value="Information Systems">Information Systems</option>
            </select>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="fac-spec">
              Specialization
            </label>
            <input
              id="fac-spec"
              type="text"
              className="form-control-pulse"
              placeholder="e.g. Distributed Databases"
              value={newFaculty.specialization}
              onChange={(e) =>
                setNewFaculty({ ...newFaculty, specialization: e.target.value })
              }
            />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label className="form-label-pulse" htmlFor="fac-email">
              Email Address
            </label>
            <input
              id="fac-email"
              type="email"
              className="form-control-pulse"
              placeholder="name@edupulse.edu"
              value={newFaculty.email}
              onChange={(e) =>
                setNewFaculty({ ...newFaculty, email: e.target.value })
              }
              required
            />
          </div>

          <div style={{ marginBottom: "24px" }}>
            <label className="form-label-pulse" htmlFor="fac-courses">
              Assigned Courses (comma separated)
            </label>
            <input
              id="fac-courses"
              type="text"
              className="form-control-pulse"
              placeholder="e.g. CS-101 Data Structures, CS-102 OS"
              value={newFaculty.courses}
              onChange={(e) =>
                setNewFaculty({ ...newFaculty, courses: e.target.value })
              }
            />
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
              Add Faculty
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
