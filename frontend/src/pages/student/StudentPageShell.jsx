import React from "react";

export function StudentPageShell({ title, description, children }) {
  return (
    <div className="student-page animate-fade-in">
      <header className="student-page-heading">
        <div>
          <span className="student-eyebrow">Student workspace</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </header>
      {children}
    </div>
  );
}

export function StudentCardHeading({ icon: Icon, title, description, action, id }) {
  return (
    <div className="faculty-chart-header">
      <div>
        <h3 id={id}>{Icon && <Icon size={17} aria-hidden="true" />} {title}</h3>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function GradeBadge({ grade }) {
  const tone = grade === "A+" || grade === "A" ? "good" : "steady";
  return <span className={`student-grade-badge ${tone}`}>{grade || "N/A"}</span>;
}

export const SampleGradeBadge = GradeBadge;
