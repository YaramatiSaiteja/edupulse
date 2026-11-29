import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Check,
  FileText,
  GraduationCap,
  Menu,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const CURRENT_YEAR = new Date().getFullYear();

const features = [
  {
    title: "Student Management",
    description:
      "Keep profiles, enrolments, and class information accurate and easy to find.",
    icon: Users,
    detail: (
      <div className="feature-record">
        <span className="record-avatar">AM</span>
        <span>
          <strong>Alex Morgan</strong>
          <small>Class 10 · Active</small>
        </span>
        <Check size={14} />
      </div>
    ),
  },
  {
    title: "Attendance Tracking",
    description:
      "Capture the daily picture quickly, with a clear view for every academic team.",
    icon: CalendarCheck,
    detail: (
      <div className="attendance-detail">
        <span>
          <strong>Today</strong>
          <small>2,384 present</small>
        </span>
        <div className="mini-bars">
          <i style={{ height: "72%" }} />
          <i style={{ height: "91%" }} />
          <i style={{ height: "78%" }} />
          <i style={{ height: "96%" }} />
          <i style={{ height: "85%" }} />
        </div>
      </div>
    ),
  },
  {
    title: "Academic Results",
    description:
      "Record and review marks through consistent workflows built for faculty.",
    icon: BarChart3,
    detail: (
      <div className="results-detail">
        <span>
          <strong>Term average</strong>
          <small>Across all classes</small>
        </span>
        <b>
          87<span>%</span>
        </b>
        <TrendingUp size={15} />
      </div>
    ),
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const destination =
    user?.role?.toUpperCase() === "ADMIN"
      ? "/admin/dashboard"
      : user?.role?.toUpperCase() === "STUDENT"
        ? "/student/dashboard"
        : "/faculty/dashboard";
  const workspaceLink = user ? destination : "/register";
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="landing-page">
      <header className="landing-header">
        <nav className="container landing-nav" aria-label="Primary navigation">
          <Link className="landing-wordmark" to="/" aria-label="EduPulse home">
            <GraduationCap size={21} /> Edu<span>Pulse</span>
          </Link>
          <button
            className="landing-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="landing-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
            <span className="sr-only">Toggle navigation</span>
          </button>
          <div
            id="landing-navigation"
            className={`landing-actions${menuOpen ? " is-open" : ""}`}
          >
            <a
              className="landing-nav-link"
              href="#features"
              onClick={closeMenu}
            >
              Product / Features
            </a>
            {!user && (
              <Link
                className="landing-nav-link"
                to="/login"
                onClick={closeMenu}
              >
                Login
              </Link>
            )}
            <Link
              className="landing-nav-cta"
              to={workspaceLink}
              onClick={closeMenu}
            >
              {user ? "Open workspace" : "Get Started"}
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="landing-hero" aria-labelledby="landing-title">
          <div className="container landing-hero-inner">
            <div className="landing-hero-copy">
              <p className="landing-kicker">
                The smarter way to manage academics
              </p>
              <h1 id="landing-title">
                Your entire campus. <span>One connected platform.</span>
              </h1>
              <p className="landing-intro">
                Bring student information, attendance, and academic results
                together so your teams can spend less time searching and more
                time supporting learners.
              </p>
              <div className="landing-hero-actions">
                <Link
                  className="landing-button landing-button-primary"
                  to={workspaceLink}
                >
                  {user ? "Open workspace" : "Get Started"}{" "}
                  <ArrowRight size={16} />
                </Link>
                <a className="landing-text-link" href="#features">
                  Explore Features <ArrowRight size={14} />
                </a>
              </div>
              <p className="landing-trust">
                <ShieldMark /> One workspace for academic operations.
              </p>
            </div>
            <ProductPreview />
          </div>
        </section>

        <section
          id="features"
          className="landing-features"
          aria-labelledby="features-title"
        >
          <div className="container">
            <p className="landing-kicker landing-kicker-dark">
              Built for academic teams
            </p>
            <h2 id="features-title">
              Everything your institution needs to stay in sync.
            </h2>
            <p className="landing-section-description">
              Manage student records, daily attendance, and academic performance
              through one connected workspace.
            </p>
            <div className="row g-4 landing-feature-grid">
              {features.map(({ title, description, icon: Icon, detail }) => (
                <div className="col-md-4" key={title}>
                  <article className="landing-feature">
                    <div className="landing-feature-icon">
                      <Icon size={20} strokeWidth={1.8} />
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <div className="feature-detail">{detail}</div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="landing-showcase" aria-labelledby="showcase-title">
          <div className="container showcase-grid">
            <div className="showcase-copy">
              <p className="landing-kicker landing-kicker-dark">
                One clear view
              </p>
              <h2 id="showcase-title">
                From daily attendance to academic insights.
              </h2>
              <p className="landing-section-description">
                Turn everyday academic activity into a calmer, more informed
                workflow for every team.
              </p>
              <ul className="showcase-benefits">
                <li>
                  <Check size={16} /> One source of truth for student records
                </li>
                <li>
                  <Check size={16} /> Faster daily attendance workflows
                </li>
                <li>
                  <Check size={16} /> Results that are easy to review
                </li>
              </ul>
              <Link
                className="landing-button landing-button-outline"
                to={workspaceLink}
              >
                {user ? "Open workspace" : "Get Started"}{" "}
                <ArrowRight size={16} />
              </Link>
            </div>
            <AttendancePreview />
          </div>
        </section>

        <section className="landing-cta container" aria-labelledby="cta-title">
          <div>
            <p className="landing-kicker">A better academic day starts here</p>
            <h2 id="cta-title">Bring your academic operations together.</h2>
            <p>A clearer, more organized workspace for your institution.</p>
          </div>
          <Link
            className="landing-button landing-button-light"
            to={workspaceLink}
          >
            {user ? "Open workspace" : "Get Started"} <ArrowRight size={16} />
          </Link>
        </section>
      </main>

      <footer className="container landing-footer">
        <Link className="landing-wordmark landing-wordmark-dark" to="/">
          <GraduationCap size={18} /> Edu<span>Pulse</span>
        </Link>
        <div className="footer-links">
          <a href="#features">Features</a>
          {!user && <Link to="/login">Login</Link>}
          <Link to={workspaceLink}>Get Started</Link>
        </div>
        <span>© {CURRENT_YEAR} EduPulse</span>
      </footer>
    </div>
  );
}

function ShieldMark() {
  return (
    <span className="trust-mark">
      <Check size={11} />
    </span>
  );
}

function ProductPreview() {
  return (
    <div
      className="product-preview"
      role="region"
      aria-labelledby="workspace-preview-title"
    >
      <span id="workspace-preview-title" className="sr-only">
        Illustrative campus workspace preview
      </span>
      <span className="sr-only">
        A dashboard showing total students, attendance rate, academic
        performance, a seven-day attendance trend, and recent activity.
      </span>
      <aside className="preview-sidebar">
        <div className="preview-mark">
          <GraduationCap size={17} />
        </div>
        <div className="preview-side-item active">
          <BarChart3 size={13} />
          <span>Dashboard</span>
        </div>
        <div className="preview-side-item">
          <Users size={13} />
          <span>Students</span>
        </div>
        <div className="preview-side-item">
          <CalendarCheck size={13} />
          <span>Attendance</span>
        </div>
        <div className="preview-side-item">
          <FileText size={13} />
          <span>Results</span>
        </div>
      </aside>
      <div className="preview-content">
        <div className="preview-topline">
          <div>
            <small>Campus Overview</small>
            <strong>Good morning, academic team</strong>
            <span>Tuesday, 24 September 2024</span>
          </div>
          <span className="preview-avatar">EP</span>
        </div>
        <div className="preview-label">Illustrative workspace</div>
        <div className="preview-metrics">
          <div>
            <span>Total Students</span>
            <strong>2,480</strong>
            <small>+8.2% this term</small>
          </div>
          <div>
            <span>Attendance Rate</span>
            <strong>94.6%</strong>
            <small>Across all classes</small>
          </div>
          <div>
            <span>Academic Performance</span>
            <strong>87%</strong>
            <small>Reviewed this week</small>
          </div>
        </div>
        <div className="preview-lower">
          <div className="preview-chart">
            <div className="preview-subhead">
              <strong>Attendance trend</strong>
              <span>Last 7 days</span>
            </div>
            <div className="chart-bars" aria-hidden="true">
              {[52, 70, 61, 82, 67, 91, 77].map((height, index) => (
                <i key={index} style={{ height: `${height}%` }} />
              ))}
            </div>
            <div className="chart-days">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>
          </div>
          <div className="preview-activity">
            <div className="preview-subhead">
              <strong>Recent activity</strong>
            </div>
            <p>
              <Check size={12} /> Results updated
            </p>
            <p>
              <Check size={12} /> New class added
            </p>
            <p>
              <Check size={12} /> Attendance marked
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AttendancePreview() {
  return (
    <div
      className="showcase-preview"
      role="region"
      aria-labelledby="attendance-preview-title"
    >
      <span id="attendance-preview-title" className="sr-only">
        Illustrative attendance and results preview
      </span>
      <span className="sr-only">
        A class attendance and results view showing present students, average
        score, tracked classes, status rows, and a performance overview chart.
      </span>
      <div className="showcase-preview-head">
        <div>
          <small>Attendance & results</small>
          <strong>Class 10 · September</strong>
        </div>
        <span className="preview-avatar">AM</span>
      </div>
      <div className="showcase-stat-row">
        <div>
          <small>Present today</small>
          <strong>94.6%</strong>
        </div>
        <div>
          <small>Average score</small>
          <strong>87%</strong>
        </div>
        <div>
          <small>Classes tracked</small>
          <strong>24</strong>
        </div>
      </div>
      <div className="showcase-table">
        <div className="table-heading">
          <span>Student</span>
          <span>Status</span>
          <span>Score</span>
        </div>
        {[
          ["Alex Morgan", "Present", "92"],
          ["Jamie Lee", "Present", "88"],
          ["Taylor Shah", "Late", "81"],
        ].map(([name, status, score]) => (
          <div className="table-row" key={name}>
            <span>
              <i className="row-dot" />
              {name}
            </span>
            <b className={status === "Late" ? "late" : ""}>{status}</b>
            <strong>{score}%</strong>
          </div>
        ))}
      </div>
      <div className="showcase-chart">
        <span>Performance overview</span>
        <div>
          {[38, 55, 48, 72, 65, 84, 78].map((height, index) => (
            <i key={index} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
