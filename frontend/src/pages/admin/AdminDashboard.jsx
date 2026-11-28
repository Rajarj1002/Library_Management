import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import {
  Book,
  Copy,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  TrendingUp,
  Shield,
  Sliders,
  FileText,
  Search,
} from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/dashboard/stats")
      .then((res) => {
        if (res.data.success) {
          setStats(res.data.data);
        }
      })
      .catch((err) => console.error("Failed to load dashboard stats:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Loading administrative dashboard metrics...</small>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Book Titles",
      value: stats?.total_books ?? 0,
      icon: <Book size={20} />,
      color: "blue",
      subtitle: "Unique catalogued titles",
    },
    {
      title: "Total Physical Copies",
      value: stats?.total_copies ?? 0,
      icon: <Copy size={20} />,
      color: "info",
      subtitle: "Registered barcodes in stacks",
    },
    {
      title: "Available Copies",
      value: stats?.available_copies ?? 0,
      icon: <CheckCircle size={20} />,
      color: "success",
      subtitle: "Ready for immediate checkout",
    },
    {
      title: "Active Issues",
      value: stats?.active_issues ?? 0,
      icon: <Clock size={20} />,
      color: "warning",
      subtitle: "Currently borrowed by students",
    },
    {
      title: "Overdue Loans",
      value: stats?.overdue_issues ?? 0,
      icon: <AlertTriangle size={20} />,
      color: "danger",
      subtitle: "Passed due date",
    },
    {
      title: "Enrolled Students",
      value: stats?.total_students ?? 0,
      icon: <Users size={20} />,
      color: "blue",
      subtitle: "Registered member accounts",
    },
    {
      title: "Fines Collected",
      value: `₹${stats?.total_fines_collected ?? 0}`,
      icon: <TrendingUp size={20} />,
      color: "success",
      subtitle: "Cleared revenue payments",
    },
    {
      title: "Pending Fine Dues",
      value: `₹${stats?.total_fines_unpaid ?? 0}`,
      icon: <DollarSign size={20} />,
      color: "danger",
      subtitle: "Unpaid dues balance",
    },
  ];

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Executive Management</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Administrator Console
            </h3>
            <p className="text-muted small mb-0">
              System-wide operational oversight, book inventory metrics, and governance controls
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/admin/librarians" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <Shield size={14} />
              <span>Staff Accounts</span>
            </Link>
            <Link to="/admin/settings" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <Sliders size={14} />
              <span>Policies</span>
            </Link>
            <Link to="/books" className="btn btn-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <Search size={14} />
              <span>Catalogue</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="row g-3 mb-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="col-12 col-sm-6 col-lg-3">
            <DashboardCard
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color}
              subtitle={card.subtitle}
            />
          </div>
        ))}
      </div>

      {/* Quick Governance Links */}
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/admin/librarians" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <Shield size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Manage Librarians</h6>
                <small className="text-muted">Create & manage staff logins</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/admin/users" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <Users size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Student Members</h6>
                <small className="text-muted">Active memberships & statuses</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/admin/settings" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <Sliders size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Library Policies</h6>
                <small className="text-muted">Loan periods & fine rates</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/admin/audit-logs" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <FileText size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Security Audit Logs</h6>
                <small className="text-muted">Full activity & access trails</small>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
