import React from "react";

export default function DashboardCard({ title, value, icon, color = "blue", subtitle, trend }) {
  // Color configuration
  const colorMap = {
    blue: {
      border: "border-primary",
      iconBg: "var(--blue-50)",
      iconColor: "var(--primary-blue)",
      borderAccent: "#bfdbfe",
    },
    success: {
      border: "border-success",
      iconBg: "#ecfdf5",
      iconColor: "#10b981",
      borderAccent: "#a7f3d0",
    },
    warning: {
      border: "border-warning",
      iconBg: "#fffbeb",
      iconColor: "#f59e0b",
      borderAccent: "#fde68a",
    },
    danger: {
      border: "border-danger",
      iconBg: "#fef2f2",
      iconColor: "#ef4444",
      borderAccent: "#fecaca",
    },
    info: {
      border: "border-info",
      iconBg: "#f0f9ff",
      iconColor: "#0284c7",
      borderAccent: "#bae6fd",
    },
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <div className="card h-100 p-3 card-interactive border-0 shadow-sm" style={{ borderLeft: `4px solid ${scheme.iconColor} !important` }}>
      <div className="d-flex justify-content-between align-items-start mb-2">
        <span className="text-muted small fw-semibold text-uppercase tracking-wider" style={{ fontSize: "0.75rem" }}>
          {title}
        </span>
        <div
          className="d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: "40px",
            height: "40px",
            backgroundColor: scheme.iconBg,
            color: scheme.iconColor,
            border: `1px solid ${scheme.borderAccent}`,
          }}
        >
          {icon}
        </div>
      </div>
      <h3 className="fw-bold mb-1 text-dark" style={{ letterSpacing: "-0.02em" }}>
        {value}
      </h3>
      {subtitle && <small className="text-muted mt-auto" style={{ fontSize: "0.78rem" }}>{subtitle}</small>}
    </div>
  );
}
