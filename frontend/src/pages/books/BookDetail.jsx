import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { BookOpen, CheckCircle, XCircle, ArrowLeft, Bookmark, QrCode } from "lucide-react";

export default function BookDetail() {
  const { id } = useParams();
  const { isStudent } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);

  const fetchBook = () => {
    setLoading(true);
    api
      .get(`/books/${id}`)
      .then((res) => {
        if (res.data.success) {
          setBook(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBook();
  }, [id]);

  const handleReserve = async () => {
    try {
      const res = await api.post("/reservations", { book_id: parseInt(id) });
      if (res.data.success) {
        setFeedback({
          type: "success",
          message: "Book added to your reservation queue! You will be notified when a copy is checked back in.",
        });
        fetchBook();
      }
    } catch (err) {
      setFeedback({ type: "danger", message: err.response?.data?.message || "Failed to reserve book." });
    }
  };

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Loading book inventory details...</small>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="card bg-white border-0 shadow-sm p-5 text-center">
        <XCircle size={40} className="text-danger mx-auto mb-2" />
        <h5 className="fw-bold text-dark">Book Record Not Found</h5>
        <p className="text-muted small mb-3">The requested book title does not exist or has been archived.</p>
        <Link to="/books" className="btn btn-outline-primary btn-sm rounded-pill mx-auto">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Back & Breadcrumb */}
      <div className="mb-3">
        <Link to="/books" className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1 rounded-pill">
          <ArrowLeft size={14} />
          <span>Back to Catalogue</span>
        </Link>
      </div>

      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">{book.category_name || "General Collection"}</span>
              {book.available_copies > 0 ? (
                <span className="badge badge-success-soft">
                  {book.available_copies} of {book.total_copies} Available
                </span>
              ) : (
                <span className="badge badge-danger-soft">All Copies Checked Out</span>
              )}
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              {book.title}
            </h3>
            {book.subtitle && <p className="text-muted small mb-0">{book.subtitle}</p>}
          </div>

          {isStudent && book.available_copies === 0 && (
            <button
              onClick={handleReserve}
              className="btn btn-warning btn-sm d-flex align-items-center gap-2 fw-semibold rounded-3 text-dark px-3 py-2"
            >
              <Bookmark size={16} />
              <span>Reserve Next Copy</span>
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <div
          className={`alert alert-${feedback.type} alert-dismissible fade show d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-4`}
          role="alert"
        >
          {feedback.type === "success" ? <CheckCircle size={16} className="flex-shrink-0" /> : <XCircle size={16} className="flex-shrink-0" />}
          <div>{feedback.message}</div>
          <button type="button" className="btn-close" onClick={() => setFeedback(null)}></button>
        </div>
      )}

      <div className="row g-4">
        {/* Metadata Card */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 p-4 h-100 bg-white">
            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <BookOpen size={18} className="text-primary" />
              <span>Book Specifications</span>
            </h5>

            <dl className="row small mb-0 g-2">
              <dt className="col-sm-4 text-muted">ISBN Number</dt>
              <dd className="col-sm-8 fw-semibold text-dark"><code>{book.isbn}</code></dd>

              <dt className="col-sm-4 text-muted">Authors</dt>
              <dd className="col-sm-8 text-dark">{book.authors?.map((a) => a.name).join(", ") || "Unknown"}</dd>

              <dt className="col-sm-4 text-muted">Publisher</dt>
              <dd className="col-sm-8 text-dark">{book.publisher_name || "Academic Press"}</dd>

              <dt className="col-sm-4 text-muted">Edition</dt>
              <dd className="col-sm-8 text-dark">{book.edition || "1st Edition"}</dd>

              <dt className="col-sm-4 text-muted">Publication Year</dt>
              <dd className="col-sm-8 text-dark">{book.publication_year || "-"}</dd>

              <dt className="col-sm-4 text-muted">Physical Shelf</dt>
              <dd className="col-sm-8 text-dark fw-semibold">{book.shelf_location || "Central Stacks"}</dd>
            </dl>

            {book.description && (
              <div className="mt-4 pt-3 border-top">
                <h6 className="fw-bold text-dark small mb-1">Synopsis / Overview</h6>
                <p className="text-muted small mb-0">{book.description}</p>
              </div>
            )}
          </div>
        </div>

        {/* Physical Copies Inventory Table */}
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 p-4 h-100 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                  <QrCode size={18} className="text-primary" />
                  <span>Physical Copies Inventory</span>
                </h5>
                <small className="text-muted">Unique barcoded accession copies registered in stacks</small>
              </div>
              <span className="badge badge-blue">{book.total_copies} Copies Total</span>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Accession Barcode</th>
                    <th>Availability Status</th>
                    <th>Shelf Condition</th>
                  </tr>
                </thead>
                <tbody>
                  {book.copies && book.copies.length > 0 ? (
                    book.copies.map((copy) => (
                      <tr key={copy.copy_id}>
                        <td>
                          <span className="badge badge-blue font-monospace">{copy.accession_number}</span>
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              copy.status === "available"
                                ? "badge-success-soft"
                                : copy.status === "issued"
                                ? "badge-danger-soft"
                                : "badge-warning-soft"
                            }`}
                          >
                            {copy.status === "available" ? "On Shelf (Available)" : copy.status}
                          </span>
                        </td>
                        <td className="small text-muted">{copy.condition_notes || "Good"}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="text-center py-4 text-muted small">
                        No physical copies registered for this title yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
