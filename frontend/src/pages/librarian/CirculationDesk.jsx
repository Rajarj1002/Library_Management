import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { ArrowRightLeft, CheckCircle, AlertTriangle, Search, BookOpen, User, RefreshCw } from "lucide-react";

export default function CirculationDesk() {
  const [activeTab, setActiveTab] = useState("issue"); // 'issue' | 'return' | 'active'

  // Issue Form State
  const [issueData, setIssueData] = useState({
    accession_number: "",
    register_number: "",
    notes: "",
  });

  // Return Form State
  const [returnData, setReturnData] = useState({
    accession_number: "",
    notes: "",
  });

  const [activeLoans, setActiveLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'danger' | 'warning', message: '' }

  const loadActiveLoans = () => {
    api
      .get("/circulation/active")
      .then((res) => {
        if (res.data.success) {
          setActiveLoans(res.data.data);
        }
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    if (activeTab === "active") {
      loadActiveLoans();
    }
  }, [activeTab]);

  const handleIssueSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.post("/circulation/issue", issueData);
      if (res.data.success) {
        setFeedback({
          type: "success",
          message: `Successfully issued '${res.data.data.book_title}' (Accession: ${res.data.data.accession_number}) to ${res.data.data.student_name} (${res.data.data.register_number}). Scheduled due date: ${res.data.data.due_date?.slice(0, 10)}.`,
        });
        setIssueData({ accession_number: "", register_number: "", notes: "" });
      }
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Failed to issue book.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.post("/circulation/return", returnData);
      if (res.data.success) {
        const item = res.data.data;
        let msg = `Successfully checked in '${item.book_title}' (Copy: ${item.accession_number}).`;
        if (item.fine) {
          msg += ` Overdue fine of ₹${item.fine.amount} generated (${item.fine.overdue_days} days overdue).`;
        }
        setFeedback({
          type: item.fine ? "warning" : "success",
          message: msg,
        });
        setReturnData({ accession_number: "", notes: "" });
      }
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Failed to process return.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="badge badge-blue">Circulation Desk</span>
        </div>
        <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
          Circulation & Loan Operations
        </h3>
        <p className="text-muted small mb-0">
          Fast-track physical copy checkout, returns verification, automated fine calculation, and loan audit
        </p>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-4`}
          role="alert"
        >
          {feedback.type === "success" && <CheckCircle size={16} className="flex-shrink-0" />}
          {feedback.type === "warning" && <AlertTriangle size={16} className="flex-shrink-0" />}
          {feedback.type === "danger" && <AlertTriangle size={16} className="flex-shrink-0" />}
          <div>{feedback.message}</div>
          <button type="button" className="btn-close" onClick={() => setFeedback(null)}></button>
        </div>
      )}

      {/* Modern Tabs */}
      <div className="card bg-white border-0 shadow-sm p-2 mb-4">
        <ul className="nav nav-pills nav-pills-blue gap-1">
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "issue" ? "active" : ""}`}
              onClick={() => { setActiveTab("issue"); setFeedback(null); }}
            >
              Issue Book (Checkout)
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "return" ? "active" : ""}`}
              onClick={() => { setActiveTab("return"); setFeedback(null); }}
            >
              Check-In (Return Book)
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link ${activeTab === "active" ? "active" : ""}`}
              onClick={() => { setActiveTab("active"); setFeedback(null); }}
            >
              Active Institution Loans
            </button>
          </li>
        </ul>
      </div>

      {/* Tab 1: Issue Book */}
      {activeTab === "issue" && (
        <div className="card shadow-sm border-0 p-4 bg-white" style={{ maxWidth: "600px" }}>
          <h5 className="fw-bold text-dark mb-1">Issue Book Copy to Student</h5>
          <p className="text-muted small mb-3">Scan or enter the book copy accession code and student register ID</p>

          <form onSubmit={handleIssueSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary">Book Accession Number or ISBN *</label>
              <div className="input-group">
                <span className="input-group-text"><BookOpen size={16} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. ACC-PY-001 or 978-1449355730"
                  required
                  value={issueData.accession_number}
                  onChange={(e) => setIssueData({ ...issueData, accession_number: e.target.value })}
                />
              </div>
              <div className="d-flex flex-wrap align-items-center gap-1 mt-2">
                <span className="text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Quick Demo Fill:</span>
                <button
                  type="button"
                  className="badge badge-blue border-0 py-1 px-2"
                  onClick={() => setIssueData({ ...issueData, accession_number: "ACC-PY-001" })}
                >
                  ACC-PY-001 (Python)
                </button>
                <button
                  type="button"
                  className="badge badge-blue border-0 py-1 px-2"
                  onClick={() => setIssueData({ ...issueData, accession_number: "ACC-CC-001" })}
                >
                  ACC-CC-001 (Clean Code)
                </button>
                <button
                  type="button"
                  className="badge badge-blue border-0 py-1 px-2"
                  onClick={() => setIssueData({ ...issueData, accession_number: "978-1449355730" })}
                >
                  ISBN: 978-1449355730
                </button>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary">Student Register Number *</label>
              <div className="input-group">
                <span className="input-group-text"><User size={16} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. STU2026001"
                  required
                  value={issueData.register_number}
                  onChange={(e) => setIssueData({ ...issueData, register_number: e.target.value })}
                />
              </div>
              <div className="d-flex flex-wrap align-items-center gap-1 mt-2">
                <span className="text-muted" style={{ fontSize: "11px", fontWeight: "600" }}>Quick Demo Fill:</span>
                <button
                  type="button"
                  className="badge badge-blue border-0 py-1 px-2"
                  onClick={() => setIssueData({ ...issueData, register_number: "STU2026001" })}
                >
                  STU2026001 (Rajaraman K.)
                </button>
                <button
                  type="button"
                  className="badge badge-blue border-0 py-1 px-2"
                  onClick={() => setIssueData({ ...issueData, register_number: "STU2026002" })}
                >
                  STU2026002 (Aarav Patel)
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-secondary">Transaction Notes (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Issued for pre-final project research"
                value={issueData.notes}
                onChange={(e) => setIssueData({ ...issueData, notes: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold rounded-3" disabled={loading}>
              {loading ? "Verifying Quota & Issuing..." : "Confirm & Complete Issue"}
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Return Book */}
      {activeTab === "return" && (
        <div className="card shadow-sm border-0 p-4 bg-white" style={{ maxWidth: "600px" }}>
          <h5 className="fw-bold text-dark mb-1">Check-In Book Return</h5>
          <p className="text-muted small mb-3">
            Enter the physical copy barcode or ISBN. System automatically assesses overdue days and logs fine if applicable.
          </p>

          <form onSubmit={handleReturnSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary">Book Accession Number or ISBN *</label>
              <div className="input-group">
                <span className="input-group-text"><BookOpen size={16} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. ACC-PY-001 or 978-1449355730"
                  required
                  value={returnData.accession_number}
                  onChange={(e) => setReturnData({ ...returnData, accession_number: e.target.value })}
                />
              </div>
              <small className="text-muted d-block mt-1">Accepts physical copy code (ACC-PY-001) or book ISBN.</small>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-secondary">Condition Assessment Notes</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Returned in clean condition, spine intact"
                value={returnData.notes}
                onChange={(e) => setReturnData({ ...returnData, notes: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold rounded-3" disabled={loading}>
              {loading ? "Calculating Overdue & Returning..." : "Verify Return & Update Shelf Stock"}
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Active Loans */}
      {activeTab === "active" && (
        <div className="card shadow-sm border-0 p-3 bg-white">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold text-dark mb-0">Active Loans ({activeLoans.length})</h5>
              <small className="text-muted">Currently checked out titles across all registered students</small>
            </div>
            <button className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill" onClick={loadActiveLoans}>
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Accession No.</th>
                  <th>Book Title</th>
                  <th>Borrower</th>
                  <th>Register No.</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {activeLoans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-5 text-muted small">
                      No active loans currently recorded.
                    </td>
                  </tr>
                ) : (
                  activeLoans.map((loan) => (
                    <tr key={loan.issue_id}>
                      <td><span className="badge badge-blue">{loan.accession_number}</span></td>
                      <td className="fw-semibold text-dark">{loan.book_title}</td>
                      <td>{loan.student_name}</td>
                      <td><code>{loan.register_number}</code></td>
                      <td className="small text-muted">{loan.issue_date?.slice(0, 10)}</td>
                      <td>
                        <div className={`small fw-bold ${loan.is_overdue ? "text-danger" : "text-dark"}`}>
                          {loan.due_date?.slice(0, 10)}
                        </div>
                      </td>
                      <td>
                        {loan.is_overdue ? (
                          <span className="badge badge-danger-soft">Overdue ({loan.overdue_days}d)</span>
                        ) : (
                          <span className="badge badge-success-soft">Active</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
