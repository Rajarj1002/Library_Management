import React, { useState } from "react";
import api from "../../services/api";
import { ShieldCheck, UserPlus, AlertCircle, CheckCircle } from "lucide-react";

export default function ManageLibrarians() {
  const [formData, setFormData] = useState({
    employee_id: "",
    full_name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.post("/auth/librarians", formData);
      if (res.data.success) {
        setFeedback({
          type: "success",
          message: `Librarian account for '${res.data.data.full_name}' (${res.data.data.employee_id}) created successfully!`,
        });
        setFormData({
          employee_id: "",
          full_name: "",
          email: "",
          password: "",
          phone: "",
        });
      }
    } catch (err) {
      setFeedback({
        type: "danger",
        message: err.response?.data?.message || "Failed to create librarian account.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="badge badge-blue">Governance</span>
        </div>
        <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
          Librarian Staff Management
        </h3>
        <p className="text-muted small mb-0">
          Provision and manage library staff accounts with circulation, cataloguing, and cashier privileges
        </p>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-4`}
          role="alert"
        >
          {feedback.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <div>{feedback.message}</div>
          <button type="button" className="btn-close" onClick={() => setFeedback(null)}></button>
        </div>
      )}

      <div className="card shadow-sm border-0 p-4 bg-white" style={{ maxWidth: "620px" }}>
        <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
          <UserPlus size={20} className="text-primary" />
          <span>Provision New Librarian Account</span>
        </h5>

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Employee Staff ID *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. LIB-2026-002"
              required
              value={formData.employee_id}
              onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Full Name *</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Dr. Priya Sharma"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Email Address *</label>
            <input
              type="email"
              className="form-control"
              placeholder="librarian@library.com"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Initial Password *</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="col-md-12">
            <label className="form-label small fw-semibold text-secondary">Contact Phone Number</label>
            <input
              type="tel"
              className="form-control"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="col-12 mt-4">
            <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold rounded-3" disabled={loading}>
              {loading ? "Provisioning..." : "Create Librarian Account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
