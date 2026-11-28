import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { BookOpen, LogOut, User as UserIcon, Shield, Sparkles, BookMarked } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case "admin":
        return {
          label: "Administrator",
          bg: "rgba(239, 68, 68, 0.2)",
          border: "rgba(239, 68, 68, 0.4)",
          text: "#fecaca",
          icon: <Shield size={12} className="me-1" />,
        };
      case "librarian":
        return {
          label: "Librarian Staff",
          bg: "rgba(59, 130, 246, 0.25)",
          border: "rgba(147, 197, 253, 0.4)",
          text: "#bfdbfe",
          icon: <BookMarked size={12} className="me-1" />,
        };
      default:
        return {
          label: "Student Member",
          bg: "rgba(16, 185, 129, 0.2)",
          border: "rgba(110, 231, 183, 0.4)",
          text: "#a7f3d0",
          icon: <Sparkles size={12} className="me-1" />,
        };
    }
  };

  const roleStyle = user ? getRoleBadge(user.role) : null;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-custom sticky-top px-3 py-2 shadow-sm">
      <div className="container-fluid">
        {/* Brand Logo & Name */}
        <Link className="navbar-brand d-flex align-items-center gap-2 text-white text-decoration-none" to="/">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 bg-white text-primary"
            style={{ width: "38px", height: "38px", boxShadow: "0 2px 6px rgba(0,0,0,0.15)" }}
          >
            <BookOpen size={22} className="text-primary" />
          </div>
          <div>
            <div className="fw-bold tracking-tight lh-1" style={{ fontSize: "1.15rem", letterSpacing: "-0.01em" }}>
              Smart Library
            </div>
            <small className="text-white-50 lh-1" style={{ fontSize: "0.72rem" }}>
              Academic Circulation & Knowledge Hub
            </small>
          </div>
        </Link>

        {/* User Profile & Actions */}
        {user ? (
          <div className="d-flex align-items-center gap-2 ms-auto">
            {/* Role Pill */}
            {roleStyle && (
              <span
                className="d-none d-md-inline-flex align-items-center px-2 py-1 rounded-pill small fw-semibold"
                style={{
                  backgroundColor: roleStyle.bg,
                  border: `1px solid ${roleStyle.border}`,
                  color: roleStyle.text,
                  fontSize: "0.75rem",
                }}
              >
                {roleStyle.icon}
                {roleStyle.label}
              </span>
            )}

            {/* User Email Pill */}
            <div
              className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill text-white"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                fontSize: "0.85rem",
              }}
            >
              <UserIcon size={14} className="text-white-50" />
              <span className="fw-medium text-truncate" style={{ maxWidth: "160px" }}>
                {user.email}
              </span>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="btn btn-sm text-white d-flex align-items-center gap-1 ms-1 px-3 py-1 rounded-pill"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.85)";
                e.currentTarget.style.borderColor = "rgba(239, 68, 68, 0.9)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.12)";
                e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.22)";
              }}
              title="Sign Out"
            >
              <LogOut size={14} />
              <span className="d-none d-sm-inline fw-semibold small">Logout</span>
            </button>
          </div>
        ) : (
          <div className="ms-auto d-flex gap-2">
            <Link to="/login" className="btn btn-sm btn-light fw-semibold px-3 rounded-pill text-primary">
              Sign In
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
