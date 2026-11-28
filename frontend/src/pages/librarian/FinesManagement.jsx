import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { DollarSign, CheckCircle2, ShieldAlert, CreditCard, RefreshCw } from "lucide-react";

export default function FinesManagement() {
  const { isAdmin, isStudent } = useAuth();
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFine, setSelectedFine] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [feedback, setFeedback] = useState(null);

  const fetchFines = () => {
    setLoading(true);
    const endpoint = isStudent ? "/fines/my-fines" : "/fines";
    api
      .get(endpoint)
      .then((res) => {
        if (res.data.success) {
          if (isStudent) {
            setFines(res.data.data.fines || []);
          } else {
            setFines(res.data.data || []);
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFines();
  }, [isStudent]);

  const handlePay = async (e) => {
    e.preventDefault();
    if (!selectedFine) return;
    setFeedback(null);
    try {
      const res = await api.post(`/fines/${selectedFine.fine_id}/pay`, {
        amount: parseFloat(paymentAmount),
        payment_method: paymentMethod,
      });
      if (res.data.success) {
        setFeedback({
          type: "success",
          message: `Payment of ₹${paymentAmount} successfully recorded. Receipt: ${res.data.data.payment.receipt_number}. Remaining fine balance: ₹${res.data.data.fine.balance_amount}.`,
        });
        setSelectedFine(null);
        setPaymentAmount("");
        fetchFines();
      }
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Payment processing failed.",
      });
    }
  };

  const handleWaive = async (fineId) => {
    if (!window.confirm("Are you sure you want to administratively waive this fine?")) return;
    try {
      const res = await api.post(`/fines/${fineId}/waive`, { reason: "Approved by Library Admin" });
      if (res.data.success) {
        setFeedback({ type: "success", message: "Fine successfully waived." });
        fetchFines();
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to waive fine.");
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Financial Invoicing</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              {isStudent ? "My Overdue Dues & Fine Ledger" : "Overdue Fines & Fee Collection Desk"}
            </h3>
            <p className="text-muted small mb-0">
              Track outstanding fines, overdue penalties, and record fee settlement receipts
            </p>
          </div>
          <button onClick={fetchFines} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh Ledger</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-4`}
          role="alert"
        >
          {feedback.type === "success" ? <CheckCircle2 size={16} /> : <ShieldAlert size={16} />}
          <div>{feedback.message}</div>
          <button type="button" className="btn-close" onClick={() => setFeedback(null)}></button>
        </div>
      )}

      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Fine ID</th>
                <th>Book Title</th>
                {!isStudent && <th>Member Name (Reg No)</th>}
                <th>Overdue Days</th>
                <th>Total Fine</th>
                <th>Paid Amount</th>
                <th>Balance Due</th>
                <th>Status</th>
                {!isStudent && <th>Desk Actions</th>}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading fines ledger...
                  </td>
                </tr>
              ) : fines.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted small">
                    <div className="text-success mb-1">
                      <CheckCircle2 size={32} className="mx-auto d-block mb-2" />
                      All accounts are in good standing! No outstanding fines.
                    </div>
                  </td>
                </tr>
              ) : (
                fines.map((fine) => (
                  <tr key={fine.fine_id}>
                    <td><span className="badge badge-blue">#{fine.fine_id}</span></td>
                    <td className="fw-semibold text-dark">{fine.book_title}</td>
                    {!isStudent && (
                      <td>
                        <div className="text-dark fw-medium">{fine.student_name}</div>
                        <small className="text-muted"><code>{fine.register_number}</code></small>
                      </td>
                    )}
                    <td className="small text-muted">{fine.overdue_days} days</td>
                    <td className="small fw-semibold">₹{fine.amount}</td>
                    <td className="small text-success fw-semibold">₹{fine.paid_amount}</td>
                    <td className="small fw-bold text-danger">₹{fine.balance_amount}</td>
                    <td>
                      <span
                        className={`badge ${
                          fine.status === "paid"
                            ? "badge-success-soft"
                            : fine.status === "waived"
                            ? "badge-blue"
                            : "badge-danger-soft"
                        }`}
                      >
                        {fine.status}
                      </span>
                    </td>
                    {!isStudent && (
                      <td>
                        <div className="d-flex gap-2">
                          {fine.status !== "paid" && fine.status !== "waived" && (
                            <button
                              className="btn btn-primary btn-sm rounded-3 py-1 px-2 fw-semibold"
                              onClick={() => {
                                setSelectedFine(fine);
                                setPaymentAmount(fine.balance_amount);
                              }}
                            >
                              Collect Fee
                            </button>
                          )}
                          {isAdmin && fine.status !== "waived" && fine.status !== "paid" && (
                            <button
                              className="btn btn-outline-danger btn-sm rounded-3 py-1 px-2"
                              onClick={() => handleWaive(fine.fine_id)}
                            >
                              Waive
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {selectedFine && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15, 23, 42, 0.6)" }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div className="modal-header navbar-custom text-white py-3">
                <h6 className="modal-title fw-bold text-white d-flex align-items-center gap-2">
                  <CreditCard size={18} />
                  <span>Record Fine Settlement</span>
                </h6>
                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedFine(null)}></button>
              </div>
              <form onSubmit={handlePay}>
                <div className="modal-body p-4">
                  <div className="p-3 bg-light rounded-3 border mb-3 small">
                    <div>Member: <strong className="text-dark">{selectedFine.student_name}</strong></div>
                    <div>Outstanding: <strong className="text-danger">₹{selectedFine.balance_amount}</strong></div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Amount Collected (₹) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      max={selectedFine.balance_amount}
                      className="form-control"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Settlement Method</label>
                    <select
                      className="form-select"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <option value="cash">Cash Counter Receipt</option>
                      <option value="online">Online / UPI QR</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer bg-light px-4 py-3">
                  <button type="button" className="btn btn-outline-secondary btn-sm rounded-3" onClick={() => setSelectedFine(null)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm rounded-3 px-3 fw-semibold">
                    Accept Payment
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
