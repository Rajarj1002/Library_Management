import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Sliders, Save, CheckCircle, AlertCircle } from "lucide-react";

export default function SystemSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    api
      .get("/settings")
      .then((res) => {
        if (res.data.success) {
          const map = {};
          res.data.data.forEach((s) => {
            map[s.setting_key] = s.setting_value;
          });
          setSettings(map);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (key, val) => {
    setSettings({ ...settings, [key]: val });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await api.put("/settings", settings);
      if (res.data.success) {
        setFeedback({ type: "success", message: "Library policy settings saved successfully." });
      }
    } catch (err) {
      setFeedback({ type: "danger", message: err.response?.data?.message || "Failed to update settings." });
    }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Loading circulation policies...</small>
      </div>
    );
  }

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="badge badge-blue">System Configuration</span>
        </div>
        <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
          Library System Policies
        </h3>
        <p className="text-muted small mb-0">
          Configure global borrowing durations, fine rates, reservation hold timeouts, and renewal caps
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
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Default Borrow Period (Days)</label>
            <input
              type="number"
              min="1"
              max="60"
              className="form-control"
              value={settings.borrow_period_days || "14"}
              onChange={(e) => handleChange("borrow_period_days", e.target.value)}
            />
            <small className="text-muted">Standard loan duration before book becomes overdue</small>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Overdue Fine Rate per Day (₹)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              className="form-control"
              value={settings.fine_per_day || "5.00"}
              onChange={(e) => handleChange("fine_per_day", e.target.value)}
            />
            <small className="text-muted">Daily penalty assessed on unreturned items</small>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Maximum Books per Student</label>
            <input
              type="number"
              min="1"
              max="10"
              className="form-control"
              value={settings.max_books_per_student || "3"}
              onChange={(e) => handleChange("max_books_per_student", e.target.value)}
            />
            <small className="text-muted">Concurrent active loan limit per student member</small>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Maximum Renewals Permitted</label>
            <input
              type="number"
              min="0"
              max="5"
              className="form-control"
              value={settings.max_renewals || "1"}
              onChange={(e) => handleChange("max_renewals", e.target.value)}
            />
            <small className="text-muted">How many times a student may extend an active loan without returning</small>
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold text-secondary">Reservation Hold Period (Hours)</label>
            <input
              type="number"
              min="1"
              max="168"
              className="form-control"
              value={settings.reservation_hold_hours || "48"}
              onChange={(e) => handleChange("reservation_hold_hours", e.target.value)}
            />
            <small className="text-muted">Window during which a reserved book copy is held for pickup</small>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold rounded-3">
            <Save size={18} />
            <span>Update System Policies</span>
          </button>
        </form>
      </div>
    </div>
  );
}
