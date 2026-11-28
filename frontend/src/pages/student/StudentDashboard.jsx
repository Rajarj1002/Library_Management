import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import DashboardCard from "../../components/DashboardCard";
import {
  BookOpen,
  AlertCircle,
  Bookmark,
  DollarSign,
  Calendar,
  RefreshCw,
  Search,
  CheckCircle,
  Clock,
} from "lucide-react";

export default function StudentDashboard() {
  const [stats, setStats] = useState(null);
  const [myLoans, setMyLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState(null); // { type: 'success' | 'danger', text: '' }

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get("/dashboard/stats"), api.get("/circulation/my-loans")])
      .then(([statsRes, loansRes]) => {
        if (statsRes.data.success) setStats(statsRes.data.data);
        if (loansRes.data.success) setMyLoans(loansRes.data.data.active_loans || []);
      })
      .catch((err) => console.error("Error loading student portal data:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRenew = async (issueId) => {
    setActionMsg(null);
    try {
      const res = await api.post(`/circulation/renew/${issueId}`);
      if (res.data.success) {
        setActionMsg({
          type: "success",
          text: `Loan renewed successfully! New due date: ${res.data.data.due_date?.slice(0, 10)}.`,
        });
        loadData();
      }
    } catch (err) {
      setActionMsg({
        type: "danger",
        text: err.response?.data?.message || "Renewal failed. Book might be overdue or waitlisted.",
      });
    }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Loading your student portal...</small>
      </div>
    );
  }

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Student Member Portal</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              My Library Desk
            </h3>
            <p className="text-muted small mb-0">
              Track borrowed books, renewal deadlines, reservation positions, and fine balances
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/books" className="btn btn-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <Search size={15} />
              <span>Browse Catalogue</span>
            </Link>
            <Link to="/student/my-reservations" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-3">
              <Bookmark size={15} />
              <span>Waitlists</span>
            </Link>
          </div>
        </div>
      </div>

      {actionMsg && (
        <div
          className={`alert alert-${actionMsg.type} alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-4`}
          role="alert"
        >
          {actionMsg.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <div>{actionMsg.text}</div>
          <button type="button" className="btn-close" onClick={() => setActionMsg(null)}></button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Currently Borrowed"
            value={`${stats?.active_loans_count ?? 0} books`}
            icon={<BookOpen size={20} />}
            color="blue"
            subtitle={`Quota: ${stats?.remaining_quota ?? 0} remaining`}
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Overdue Books"
            value={stats?.overdue_loans_count ?? 0}
            icon={<AlertCircle size={20} />}
            color="danger"
            subtitle="Return immediately to stop fines"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Active Reservations"
            value={stats?.reservations_count ?? 0}
            icon={<Bookmark size={20} />}
            color="warning"
            subtitle="Books in waiting queue"
          />
        </div>

        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Outstanding Fines"
            value={`₹${stats?.unpaid_fines_total ?? 0}`}
            icon={<DollarSign size={20} />}
            color="success"
            subtitle="Payable online or at desk"
          />
        </div>
      </div>

      {/* Active Borrowed Books Card */}
      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold text-dark mb-0">Current Borrowed Books</h5>
            <small className="text-muted">Ensure returns before due date to avoid overdue charges</small>
          </div>
          <button onClick={loadData} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>

        {myLoans.length === 0 ? (
          <div className="text-center py-5 bg-light rounded-3 border border-dashed">
            <BookOpen size={40} className="text-muted mb-2" />
            <h6 className="fw-semibold text-dark">No Books Currently Borrowed</h6>
            <p className="text-muted small mb-3">You don't have any active books on loan right now.</p>
            <Link to="/books" className="btn btn-primary btn-sm rounded-pill px-3">
              Explore Book Catalogue
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Book Title</th>
                  <th>Accession Barcode</th>
                  <th>Issued Date</th>
                  <th>Due Date</th>
                  <th>Loan Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {myLoans.map((loan) => (
                  <tr key={loan.issue_id}>
                    <td>
                      <div className="fw-semibold text-dark">{loan.book_title}</div>
                      <small className="text-muted">Issue #{loan.issue_id}</small>
                    </td>
                    <td>
                      <span className="badge badge-blue">{loan.accession_number}</span>
                    </td>
                    <td className="small text-muted">{loan.issue_date?.slice(0, 10)}</td>
                    <td>
                      <div className={`small fw-bold ${loan.is_overdue ? "text-danger" : "text-dark"}`}>
                        {loan.due_date?.slice(0, 10)}
                      </div>
                      {loan.is_overdue && (
                        <small className="text-danger d-block">Overdue by {loan.overdue_days} days</small>
                      )}
                    </td>
                    <td>
                      {loan.is_overdue ? (
                        <span className="badge badge-danger-soft">Overdue</span>
                      ) : (
                        <span className="badge badge-success-soft">Active Loan</span>
                      )}
                    </td>
                    <td>
                      <button
                        onClick={() => handleRenew(loan.issue_id)}
                        disabled={loan.is_overdue || loan.renew_count >= 1}
                        className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-3"
                        title={loan.renew_count >= 1 ? "Renewal limit (1 max) reached" : "Renew loan for 14 additional days"}
                      >
                        <RefreshCw size={13} />
                        <span>{loan.renew_count >= 1 ? "Renewed" : "Renew (14d)"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
