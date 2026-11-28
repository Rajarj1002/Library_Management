import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import {
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  AlertTriangle,
  Bookmark,
  BookOpen,
  ArrowRightLeft,
  QrCode,
  DollarSign,
  Users,
} from "lucide-react";

export default function LibrarianDashboard() {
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
      .catch((err) => console.error("Failed to load librarian stats:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Loading librarian circulation metrics...</small>
      </div>
    );
  }

  const statCards = [
    {
      title: "Today's Issued Books",
      value: stats?.today_issues ?? 0,
      icon: <ArrowUpRight size={20} />,
      color: "blue",
      subtitle: "New checkouts today",
    },
    {
      title: "Today's Returned Books",
      value: stats?.today_returns ?? 0,
      icon: <ArrowDownLeft size={20} />,
      color: "success",
      subtitle: "Checked back into stacks",
    },
    {
      title: "Total Active Loans",
      value: stats?.active_issues ?? 0,
      icon: <Clock size={20} />,
      color: "info",
      subtitle: "Currently on loan",
    },
    {
      title: "Overdue Loans",
      value: stats?.overdue_issues ?? 0,
      icon: <AlertTriangle size={20} />,
      color: "danger",
      subtitle: "Past scheduled return date",
    },
    {
      title: "Waitlist Reservations",
      value: stats?.pending_reservations ?? 0,
      icon: <Bookmark size={20} />,
      color: "warning",
      subtitle: "Students queued for books",
    },
    {
      title: "Available Shelf Copies",
      value: stats?.available_copies ?? 0,
      icon: <BookOpen size={20} />,
      color: "success",
      subtitle: "Ready for issue in racks",
    },
  ];

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Circulation Desk</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Librarian Operations Hub
            </h3>
            <p className="text-muted small mb-0">
              Manage daily circulation checkouts, returns, automated reservations, and inventory
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/circulation/desk" className="btn btn-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <ArrowRightLeft size={16} />
              <span>Circulation Desk</span>
            </Link>
            <Link to="/circulation/scanner" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <QrCode size={16} />
              <span>Optical Scanner</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="row g-3 mb-4">
        {statCards.map((card, idx) => (
          <div key={idx} className="col-12 col-sm-6 col-lg-4">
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

      {/* Quick Action Station Grid */}
      <div className="row g-3">
        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/circulation/desk" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <ArrowRightLeft size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Issue & Returns</h6>
                <small className="text-muted">Process patron transactions</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/circulation/scanner" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <QrCode size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Optical Scanner</h6>
                <small className="text-muted">Barcode/QR checkout station</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/circulation/reservations" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <Bookmark size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Reservation Queue</h6>
                <small className="text-muted">Manage waitlisted books</small>
              </div>
            </div>
          </Link>
        </div>

        <div className="col-12 col-md-6 col-lg-3">
          <Link to="/fines" className="card p-3 text-decoration-none card-interactive h-100 border-0 shadow-sm bg-white">
            <div className="d-flex align-items-center gap-3">
              <div className="icon-circle-blue">
                <DollarSign size={20} />
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">Fines & Receipts</h6>
                <small className="text-muted">Collect overdue fees & logs</small>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
