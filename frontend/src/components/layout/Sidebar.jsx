import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  Award,
  BarChart3,
  UserCheck,
  User,
  X,
} from "lucide-react";
export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const role = (user?.role || "FACULTY").toUpperCase();
  const groups =
    role === "STUDENT"
      ? [
          [
            "WORKSPACE",
            [
              ["/student/dashboard", "Student Dashboard", LayoutDashboard],
              ["/student/profile", "My Profile", User],
              ["/student/attendance", "My Attendance", CalendarCheck],
              ["/student/results", "My Results & Grades", Award],
            ],
          ],
        ]
      : role === "ADMIN"
      ? [
          [
            "Overview",
            [["/admin/dashboard", "Admin overview", LayoutDashboard]],
          ],
          [
            "Academic operations",
            [
              ["/students", "Students", Users],
              ["/attendance", "Attendance", CalendarCheck],
              ["/results", "Results & grading", Award],
            ],
          ],
          [
            "Administration",
            [
              ["/admin/faculty", "Faculty directory", UserCheck],
              ["/admin/analytics", "Academic analytics", BarChart3],
            ],
          ],
          ["Account", [["/profile", "Profile & security", User]]],
        ]
      : [
          [
            "Workspace",
            [
              ["/faculty/dashboard", "Faculty dashboard", LayoutDashboard],
              ["/students", "Student directory", Users],
              ["/attendance", "Daily attendance", CalendarCheck],
              ["/results", "Results & grading", Award],
            ],
          ],
          ["Account", [["/profile", "Profile & security", User]]],
        ];
  return (
    <>
      {isOpen && (
        <div className="sidebar-overlay d-lg-none" onClick={onClose} />
      )}
      <aside className={`sidebar-responsive ${isOpen ? "show" : ""}`}>
        <div>
          <div className="sidebar-mobile-head d-flex d-lg-none">
            <strong>Navigation</strong>
            <button
              className="btn-pulse-secondary icon-button"
              onClick={onClose}
              aria-label="Close navigation"
            >
              <X size={15} />
            </button>
          </div>
          <nav>
            {groups.map(([label, links]) => (
              <div className="sidebar-group" key={label}>
                <div className="sidebar-group-label">{label}</div>
                {links.map(([to, text, Icon]) => (
                  <NavLink
                    className="sidebar-link"
                    key={to}
                    to={to}
                    onClick={onClose}
                  >
                    <Icon size={17} />
                    <span>{text}</span>
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>
        </div>
        <div className="sidebar-footer">
          <strong>EduPulse workspace</strong>
          <span>{role} access · gateway 8080</span>
        </div>
      </aside>
    </>
  );
}
