import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Bookmark, X, AlertCircle, Clock, CheckCircle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

export default function MyReservations() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const fetchReservations = () => {
    setLoading(true);
    api
      .get("/reservations/my-reservations")
      .then((res) => {
        if (res.data.success) {
          setReservations(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this book reservation?")) return;
    try {
      const res = await api.delete(`/reservations/${id}`);
      if (res.data.success) {
        setFeedback({ type: "success", message: "Reservation cancelled successfully." });
        fetchReservations();
      }
    } catch (err) {
      setFeedback({ type: "danger", message: err.response?.data?.message || "Failed to cancel." });
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Student Waitlist</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              My Book Reservations
            </h3>
            <p className="text-muted small mb-0">
              Track your active queue positions, book availability alerts, and hold pickup allocations
            </p>
          </div>
          <div className="d-flex gap-2">
            <Link to="/books" className="btn btn-primary btn-sm rounded-3 fw-semibold">
              Browse Catalogue
            </Link>
            <button onClick={fetchReservations} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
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

      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Booking Ref</th>
                <th>Book Title</th>
                <th>Request Date</th>
                <th>Queue Position</th>
                <th>Status</th>
                <th>Allocated Copy</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading your reservations...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted small">
                    <Bookmark size={32} className="mx-auto d-block mb-2 text-muted opacity-50" />
                    You have no active reservations. If a book is checked out, you can reserve it from the catalogue!
                  </td>
                </tr>
              ) : (
                reservations.map((res) => (
                  <tr key={res.reservation_id}>
                    <td><span className="badge badge-blue">#{res.reservation_id}</span></td>
                    <td className="fw-semibold text-dark">{res.book_title}</td>
                    <td className="small text-muted">{res.reservation_date?.slice(0, 10)}</td>
                    <td>
                      {res.status === "pending" ? (
                        <span className="badge badge-warning-soft">
                          Position #{res.queue_position}
                        </span>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          res.status === "allocated"
                            ? "badge-success-soft"
                            : res.status === "pending"
                            ? "badge-blue"
                            : "bg-light text-secondary border"
                        }`}
                      >
                        {res.status === "allocated" ? "Ready for Pickup" : res.status}
                      </span>
                    </td>
                    <td>
                      {res.allocated_accession ? (
                        <span className="badge badge-blue font-monospace">
                          {res.allocated_accession}
                        </span>
                      ) : (
                        <span className="text-muted small">Waiting for return</span>
                      )}
                    </td>
                    <td>
                      {res.status === "pending" && (
                        <button
                          className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 rounded-pill"
                          onClick={() => handleCancel(res.reservation_id)}
                          title="Cancel reservation"
                        >
                          <X size={14} />
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
