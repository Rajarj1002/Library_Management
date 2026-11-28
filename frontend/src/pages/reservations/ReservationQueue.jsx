import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Bookmark, Clock, CheckCircle, RefreshCw } from "lucide-react";

export default function ReservationQueue() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQueue = () => {
    setLoading(true);
    api
      .get("/reservations")
      .then((res) => {
        if (res.data.success) {
          setReservations(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Circulation Fulfillment</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Reservation Waitlist Queue
            </h3>
            <p className="text-muted small mb-0">
              Overview of student book waitlists, queue positions, and automated book allocation holds
            </p>
          </div>
          <button onClick={fetchQueue} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh Queue</span>
          </button>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Queue Position</th>
                <th>Book Title</th>
                <th>Student Patron</th>
                <th>Register No.</th>
                <th>Request Date</th>
                <th>Hold Status</th>
                <th>Hold Expiration</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading waitlist queue...
                  </td>
                </tr>
              ) : reservations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted small">
                    <Bookmark size={32} className="mx-auto d-block mb-2 text-muted opacity-50" />
                    No active reservations in queue.
                  </td>
                </tr>
              ) : (
                reservations.map((res) => (
                  <tr key={res.reservation_id}>
                    <td>
                      <span className="badge badge-blue font-monospace">
                        #{res.queue_position}
                      </span>
                    </td>
                    <td className="fw-semibold text-dark">{res.book_title}</td>
                    <td>{res.student_name}</td>
                    <td><code>{res.register_number}</code></td>
                    <td className="small text-muted">{res.reservation_date?.slice(0, 10)}</td>
                    <td>
                      <span
                        className={`badge ${
                          res.status === "allocated"
                            ? "badge-success-soft"
                            : res.status === "pending"
                            ? "badge-warning-soft"
                            : "badge-blue"
                        }`}
                      >
                        {res.status === "allocated" ? "Ready for Pickup" : res.status}
                      </span>
                    </td>
                    <td className="small text-muted">
                      {res.hold_expires_at ? res.hold_expires_at.slice(0, 16).replace("T", " ") : "N/A"}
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
