import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const icons = {
    success: (
      <CheckCircle2 size={18} className="text-emerald-400" color="#34d399" />
    ),
    error: <AlertCircle size={18} className="text-rose-400" color="#f87171" />,
    info: <Info size={18} className="text-blue-400" color="#60a5fa" />,
  };

  const bgStyles = {
    success: "rgba(16, 185, 129, 0.15)",
    error: "rgba(239, 68, 68, 0.15)",
    info: "rgba(59, 130, 246, 0.15)",
  };

  const borderStyles = {
    success: "rgba(16, 185, 129, 0.4)",
    error: "rgba(239, 68, 68, 0.4)",
    info: "rgba(59, 130, 246, 0.4)",
  };

  return (
    <div
      style={{
        position: "fixed",
        bottom: "24px",
        right: "24px",
        zIndex: 9999,
        background: "#111827",
        border: `1px solid ${borderStyles[toast.type] || borderStyles.info}`,
        borderRadius: "12px",
        padding: "14px 18px",
        boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.6)",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        maxWidth: "400px",
        animation: "fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      <div
        style={{
          background: bgStyles[toast.type] || bgStyles.info,
          padding: "6px",
          borderRadius: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icons[toast.type] || icons.info}
      </div>
      <p
        style={{
          margin: 0,
          fontSize: "0.875rem",
          color: "#f8fafc",
          fontWeight: 500,
          flex: 1,
        }}
      >
        {toast.message}
      </p>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: "none",
            border: "none",
            color: "#94a3b8",
            cursor: "pointer",
            padding: "4px",
            display: "flex",
          }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
