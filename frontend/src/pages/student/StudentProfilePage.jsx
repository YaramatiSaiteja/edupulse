import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle,
  CheckCircle2,
  Edit3,
  Hash,
  Key,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  School,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { studentApi } from "../../services/api";
import { RoleBadge } from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import { StudentPageShell } from "./StudentPageShell";
import "./student-pages.css";

export default function StudentProfilePage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [successBanner, setSuccessBanner] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchProfile() {
      try {
        setLoading(true);
        setError(null);
        const data = await studentApi.getMe();
        if (isMounted) {
          setProfile(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load student profile details.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleOpenEdit = () => {
    setEditForm({
      name: profile?.name || "",
      email: profile?.email || "",
    });
    setSaveError(null);
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editForm.name.trim()) {
      setSaveError("Full Name is required.");
      return;
    }
    try {
      setSaving(true);
      setSaveError(null);
      const updated = await studentApi.updateMe({
        name: editForm.name.trim(),
        email: editForm.email.trim() || null,
      });
      setProfile(updated);
      setIsEditing(false);
      setSuccessBanner("Profile details updated successfully!");
      setTimeout(() => setSuccessBanner(null), 5000);
    } catch (err) {
      setSaveError(err.message || "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <StudentPageShell
        title="Student Profile"
        description="Official student identity record, academic enrollment, and portal credentials."
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "340px",
            gap: 14,
          }}
        >
          <Loader2 className="animate-spin" size={38} color="var(--teal-600)" />
          <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Loading student profile record...
          </span>
        </div>
      </StudentPageShell>
    );
  }

  if (error || !profile) {
    return (
      <StudentPageShell
        title="Student Profile"
        description="Official student identity record, academic enrollment, and portal credentials."
      >
        <div
          className="pulse-alert-error"
          role="alert"
          style={{ margin: "24px 0", display: "flex", gap: 12, alignItems: "center" }}
        >
          <ShieldAlert size={24} />
          <div>
            <strong>Unable to load profile</strong>
            <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
              {error || "Student record not found."}
            </p>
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

  return (
    <StudentPageShell
      title="Student Profile"
      description="Official student identity record, academic enrollment, and portal credentials."
    >
      <div className="student-page">
        {/* Success Alert Banner */}
        {successBanner && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 18px",
              borderRadius: "var(--radius-md)",
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              boxShadow: "0 2px 6px rgba(16, 185, 129, 0.1)",
            }}
            role="status"
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <CheckCircle2 size={20} color="#059669" />
              <strong style={{ fontSize: "0.92rem" }}>{successBanner}</strong>
            </div>
            <button
              onClick={() => setSuccessBanner(null)}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "#065f46",
                display: "grid",
                placeItems: "center",
              }}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* ============================================================
            1. Profile Hero Identity Card
            ============================================================ */}
        <section className="student-welcome-hero">
          <div className="student-welcome-container">
            <div className="student-profile-lead">
              <div className="student-hero-avatar" aria-hidden="true">
                {initials}
              </div>
              <div className="student-hero-details">
                <h2>
                  {profile.name}
                  <RoleBadge role="STUDENT" />
                  <span className="student-status-chip">
                    <Sparkles size={12} /> Verified Identity
                  </span>
                </h2>
                <p className="student-hero-subline">
                  {profile.department || "General Department"}{" "}
                  {profile.year ? `· Year ${profile.year}` : ""}{" "}
                  {profile.section ? `· Section ${profile.section}` : ""}
                </p>
                <div className="student-hero-meta">
                  <span>
                    <Hash size={14} color="#5eead4" /> Roll No:{" "}
                    <strong>{profile.rollNumber || "Not Assigned"}</strong>
                  </span>
                  <span>
                    <UserRound size={14} color="#5eead4" /> Account ID:{" "}
                    <strong>{profile.username}</strong>
                  </span>
                  <span>
                    <CheckCircle size={14} color="#5eead4" /> Status:{" "}
                    <strong>
                      {profile.isActivated ? "Active & Enrolled" : "Pending Activation"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="student-hero-actions">
              <button
                onClick={handleOpenEdit}
                className="btn-hero-primary"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                <Edit3 size={16} /> Edit Profile
              </button>
              <Link to="/student" className="btn-hero-ghost">
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-hero-ghost">
                <LogOut size={16} /> Sign out
              </button>
            </div>
          </div>
        </section>

        {/* ============================================================
            2. Structured Detail Sections
            ============================================================ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 20,
          }}
        >
          {/* Academic Enrollment Section */}
          <section className="student-profile-section-card">
            <div className="student-profile-section-header">
              <School size={20} />
              <h3>Academic Enrollment</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <Hash size={14} /> Student Roll Number
                  </span>
                  <span className="badge-locked">
                    <Lock size={11} /> Faculty Locked
                  </span>
                </div>
                <strong className="student-detail-value">
                  {profile.rollNumber || "Not assigned"}
                </strong>
                <span className="student-detail-hint">
                  Official institution identification number (Faculty Managed)
                </span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <School size={14} /> Department & Discipline
                  </span>
                  <span className="badge-locked">
                    <Lock size={11} /> Faculty Locked
                  </span>
                </div>
                <strong className="student-detail-value">
                  {profile.department || "General"}
                </strong>
                <span className="student-detail-hint">Academic faculty division</span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <CalendarDays size={14} /> Study Year
                  </span>
                  <span className="badge-locked">
                    <Lock size={11} /> Faculty Locked
                  </span>
                </div>
                <strong className="student-detail-value">
                  {profile.year ? `Year ${profile.year}` : "Not recorded"}
                </strong>
                <span className="student-detail-hint">Current academic progression tier</span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <BookOpen size={14} /> Cohort Class & Section
                  </span>
                  <span className="badge-locked">
                    <Lock size={11} /> Faculty Locked
                  </span>
                </div>
                <strong className="student-detail-value">
                  {profile.studentClass || profile.department || "Class N/A"} · Section{" "}
                  {profile.section || "A"}
                </strong>
                <span className="student-detail-hint">Registered classroom cohort</span>
              </div>
            </div>
          </section>

          {/* Account Credentials & Contact Section */}
          <section className="student-profile-section-card">
            <div className="student-profile-section-header">
              <Key size={20} />
              <h3>Portal & Security Details</h3>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <UserRound size={14} /> Portal Username
                  </span>
                  <span className="badge-locked">
                    <Lock size={11} /> Read Only
                  </span>
                </div>
                <strong className="student-detail-value">{profile.username}</strong>
                <span className="student-detail-hint">Username used for system authentication</span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <UserCheck size={14} /> Account Status
                  </span>
                  <span className="badge-verified">
                    <CheckCircle2 size={11} /> Active
                  </span>
                </div>
                <strong
                  className="student-detail-value"
                  style={{ color: "var(--teal-600)" }}
                >
                  {profile.isActivated ? "Verified & Active" : "Pending Faculty Activation"}
                </strong>
                <span className="student-detail-hint">
                  Self-service student portal access tier
                </span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <Mail size={14} /> Contact Email Address
                  </span>
                  <button
                    type="button"
                    onClick={handleOpenEdit}
                    className="btn-detail-edit"
                  >
                    <Edit3 size={11} /> Edit
                  </button>
                </div>
                <strong
                  className="student-detail-value"
                  style={{ color: profile.email ? "var(--text-primary)" : "var(--text-muted)" }}
                >
                  {profile.email || "No email on record (Click Edit to add)"}
                </strong>
                <span className="student-detail-hint">
                  Primary institutional notification email
                </span>
              </div>

              <div className="student-detail-card">
                <div className="student-detail-header-row">
                  <span className="student-detail-label">
                    <Shield size={14} /> Database Record Reference
                  </span>
                </div>
                <strong className="student-detail-value">
                  Student Record #{profile.id}
                </strong>
                <span className="student-detail-hint">
                  Faculty Advisor Reference: #{profile.facultyId || "General"}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* ============================================================
            3. Guidelines & Privileges Card
            ============================================================ */}
        <section className="student-profile-section-card">
          <div className="student-profile-section-header">
            <Shield size={20} />
            <h3>Student Workspace Guidelines & Permissions</h3>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: 14,
            }}
          >
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: 14,
                background: "var(--bg-main)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <CheckCircle
                size={18}
                color="var(--teal-600)"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <strong
                  style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}
                >
                  Verified Identity Protection
                </strong>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Your student record is tied securely to your enrolled roll number
                  and portal credentials.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: 14,
                background: "var(--bg-main)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <CheckCircle
                size={18}
                color="var(--teal-600)"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <strong
                  style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}
                >
                  Real-Time Attendance Audit
                </strong>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Daily class attendance logs can be verified directly on your
                  attendance dashboard.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: 14,
                background: "var(--bg-main)",
                borderRadius: "var(--radius-md)",
              }}
            >
              <CheckCircle
                size={18}
                color="var(--teal-600)"
                style={{ flexShrink: 0, marginTop: 2 }}
              />
              <div>
                <strong
                  style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}
                >
                  Confidential Academic Results
                </strong>
                <p
                  style={{
                    margin: "4px 0 0",
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  Only authorized faculty and you can access your examination marks and
                  GPA records.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            4. Edit Profile Modal Dialog
            ============================================================ */}
        <Modal
          isOpen={isEditing}
          onClose={() => !saving && setIsEditing(false)}
          title="Edit Student Profile"
          maxWidth="520px"
        >
          <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {saveError && (
              <div
                className="pulse-alert-error"
                role="alert"
                style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 14px", fontSize: "0.88rem" }}
              >
                <AlertCircle size={18} />
                <span>{saveError}</span>
              </div>
            )}

            <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Update your student display name and contact email address below. Academic enrollment records like Roll Number and Department are managed by faculty administrators.
            </p>

            <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="edit-name" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>
                Full Name <span style={{ color: "var(--danger)" }}>*</span>
              </label>
              <input
                id="edit-name"
                type="text"
                className="form-control"
                value={editForm.name}
                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                placeholder="e.g. John Doe"
                required
                disabled={saving}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                  fontSize: "0.92rem",
                }}
              />
            </div>

            <div className="form-group" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="edit-email" style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>
                Contact Email Address
              </label>
              <input
                id="edit-email"
                type="email"
                className="form-control"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                placeholder="e.g. student@institution.edu"
                disabled={saving}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                  fontSize: "0.92rem",
                }}
              />
              <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Institutional notifications and academic updates will be sent to this email.
              </span>
            </div>

            {/* Read-only Academic Fields */}
            <div
              style={{
                background: "var(--bg-main)",
                borderRadius: "var(--radius-md)",
                padding: "14px",
                border: "1px dashed var(--border-color)",
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: 12,
              }}
            >
              <div>
                <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                  <Lock size={12} /> Roll Number
                </span>
                <strong style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>
                  {profile.rollNumber || "N/A"}
                </strong>
              </div>
              <div>
                <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                  <Lock size={12} /> Department
                </span>
                <strong style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>
                  {profile.department || "General"} (Year {profile.year || "1"})
                </strong>
              </div>
              <div style={{ gridColumn: "span 2" }}>
                <span style={{ fontSize: "0.76rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                  <Lock size={12} /> Portal Username
                </span>
                <strong style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>
                  {profile.username}
                </strong>
              </div>
            </div>

            {/* Modal Actions */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 12,
                marginTop: 8,
                paddingTop: 14,
                borderTop: "1px solid var(--border-color)",
              }}
            >
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="btn-pulse-secondary"
                disabled={saving}
                style={{ padding: "8px 16px" }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-pulse-primary"
                disabled={saving}
                style={{
                  padding: "8px 20px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>Save Changes</>
                )}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </StudentPageShell>
  );
}
