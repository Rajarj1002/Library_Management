import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  ArrowRightLeft,
  DollarSign,
  Search,
  BookMarked,
  ShieldCheck,
  QrCode,
  Bookmark,
  Users,
  BarChart2,
  Sliders,
  FileText,
  BookOpen,
} from "lucide-react";

export default function Sidebar() {
  const { user, isAdmin, isLibrarian, isStudent } = useAuth();

  const navClass = ({ isActive }) =>
    `sidebar-nav-item ${isActive ? "active" : ""}`;

  return (
    <aside className="sidebar-wrapper p-3 d-flex flex-column shadow-sm">
      <div className="sidebar-heading">Main Navigation</div>

      <nav className="nav flex-column mb-3">
        {/* Role-specific dashboards */}
        {isAdmin && (
          <NavLink to="/admin/dashboard" className={navClass}>
            <LayoutDashboard size={18} className="flex-shrink-0" />
            <span>Admin Console</span>
          </NavLink>
        )}
        {isLibrarian && (
          <NavLink to="/librarian/dashboard" className={navClass}>
            <LayoutDashboard size={18} className="flex-shrink-0" />
            <span>Librarian Desk</span>
          </NavLink>
        )}
        {isStudent && (
          <NavLink to="/student/dashboard" className={navClass}>
            <LayoutDashboard size={18} className="flex-shrink-0" />
            <span>Student Portal</span>
          </NavLink>
        )}

        {/* Catalog Search (for everyone) */}
        <NavLink to="/books" className={navClass}>
          <Search size={18} className="flex-shrink-0" />
          <span>Book Catalogue</span>
        </NavLink>
      </nav>

      {/* Staff Operations */}
      {(isAdmin || isLibrarian) && (
        <>
          <div className="sidebar-heading">Circulation & Desk</div>
          <nav className="nav flex-column mb-3">
            <NavLink to="/circulation/desk" className={navClass}>
              <ArrowRightLeft size={18} className="flex-shrink-0" />
              <span>Issue & Returns</span>
            </NavLink>
            <NavLink to="/circulation/scanner" className={navClass}>
              <QrCode size={18} className="flex-shrink-0" />
              <span>Barcode / QR Station</span>
            </NavLink>
            <NavLink to="/circulation/reservations" className={navClass}>
              <Bookmark size={18} className="flex-shrink-0" />
              <span>Reservation Queue</span>
            </NavLink>
            <NavLink to="/circulation/students" className={navClass}>
              <Users size={18} className="flex-shrink-0" />
              <span>Student Directory</span>
            </NavLink>
            <NavLink to="/fines" className={navClass}>
              <DollarSign size={18} className="flex-shrink-0" />
              <span>Fines & Invoicing</span>
            </NavLink>
            <NavLink to="/reports" className={navClass}>
              <BarChart2 size={18} className="flex-shrink-0" />
              <span>Analytics & Reports</span>
            </NavLink>
          </nav>
        </>
      )}

      {/* Student Specific Links */}
      {isStudent && (
        <>
          <div className="sidebar-heading">My Library</div>
          <nav className="nav flex-column mb-3">
            <NavLink to="/student/my-loans" className={navClass}>
              <BookMarked size={18} className="flex-shrink-0" />
              <span>My Borrowed Books</span>
            </NavLink>
            <NavLink to="/student/my-reservations" className={navClass}>
              <Bookmark size={18} className="flex-shrink-0" />
              <span>My Reservations</span>
            </NavLink>
            <NavLink to="/student/my-fines" className={navClass}>
              <DollarSign size={18} className="flex-shrink-0" />
              <span>My Fine Records</span>
            </NavLink>
          </nav>
        </>
      )}

      {/* Admin Governance */}
      {isAdmin && (
        <>
          <div className="sidebar-heading">Governance & Control</div>
          <nav className="nav flex-column mb-3">
            <NavLink to="/admin/librarians" className={navClass}>
              <ShieldCheck size={18} className="flex-shrink-0" />
              <span>Staff Accounts</span>
            </NavLink>
            <NavLink to="/admin/users" className={navClass}>
              <Users size={18} className="flex-shrink-0" />
              <span>Member Management</span>
            </NavLink>
            <NavLink to="/admin/settings" className={navClass}>
              <Sliders size={18} className="flex-shrink-0" />
              <span>Circulation Policies</span>
            </NavLink>
            <NavLink to="/admin/audit-logs" className={navClass}>
              <FileText size={18} className="flex-shrink-0" />
              <span>Security Audit Trail</span>
            </NavLink>
          </nav>
        </>
      )}

      {/* System Status Pill at Footer */}
      <div className="mt-auto pt-3 border-top">
        <div className="p-2 rounded-3 bg-light border d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-success"
            style={{ width: "8px", height: "8px", boxShadow: "0 0 6px #10b981" }}
          ></div>
          <div className="small lh-sm">
            <div className="fw-semibold text-dark" style={{ fontSize: "0.78rem" }}>
              System Operational
            </div>
            <div className="text-muted" style={{ fontSize: "0.7rem" }}>
              API v2.0 &bull; Connected
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
