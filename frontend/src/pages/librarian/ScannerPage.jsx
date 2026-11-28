import React, { useState } from "react";
import api from "../../services/api";
import { QrCode, Scan, ArrowRight, CheckCircle, AlertTriangle, BookOpen, Layers } from "lucide-react";
import { Link } from "react-router-dom";

export default function ScannerPage() {
  const [accessionInput, setAccessionInput] = useState("");
  const [scannedResult, setScannedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleSimulateScan = (code) => {
    setAccessionInput(code);
    lookupCopy(code);
  };

  const lookupCopy = async (code) => {
    if (!code) return;
    setLoading(true);
    setFeedback(null);
    try {
      const res = await api.get(`/books?search=${code.trim()}`);
      if (res.data.success && res.data.data.items?.length > 0) {
        setScannedResult({
          code: code.trim(),
          book: res.data.data.items[0],
        });
      } else {
        setScannedResult({
          code: code.trim(),
          book: null,
        });
      }
    } catch (err) {
      setFeedback({ type: "danger", message: "Failed to scan copy." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="badge badge-blue">Hardware Station</span>
        </div>
        <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
          Optical Barcode & QR Scanner
        </h3>
        <p className="text-muted small mb-0">
          High-velocity physical copy identification for desk checkouts, returns, and shelf audits
        </p>
      </div>

      <div className="row g-4">
        {/* Optical Scanning Station Viewfinder */}
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 p-4 text-center bg-white h-100">
            <div
              className="p-4 rounded-4 mb-3 d-flex flex-column align-items-center justify-content-center position-relative"
              style={{
                minHeight: "240px",
                backgroundColor: "var(--blue-50)",
                border: "2px dashed var(--blue-300)",
              }}
            >
              <div
                className="d-flex align-items-center justify-content-center rounded-circle bg-white shadow-sm mb-3"
                style={{ width: "70px", height: "70px" }}
              >
                <Scan size={38} className="text-primary animate-pulse" />
              </div>
              <h6 className="fw-bold text-dark mb-1">Optical Recognition Active</h6>
              <p className="text-muted small mb-0">
                Align accession QR label or barcode within sensor view
              </p>
            </div>

            <div className="input-group mb-3">
              <span className="input-group-text bg-white">
                <QrCode size={18} className="text-primary" />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Scan or enter Accession (e.g. ACC-PY-001)"
                value={accessionInput}
                onChange={(e) => setAccessionInput(e.target.value)}
              />
              <button
                className="btn btn-primary px-3 fw-semibold"
                type="button"
                onClick={() => lookupCopy(accessionInput)}
                disabled={loading}
              >
                {loading ? "Scanning..." : "Process Scan"}
              </button>
            </div>

            <div className="text-start mt-2">
              <small className="text-muted d-block mb-2 fw-semibold" style={{ fontSize: "0.75rem" }}>
                SIMULATE TEST LABELS:
              </small>
              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary rounded-pill py-1 px-3"
                  onClick={() => handleSimulateScan("ACC-PY-001")}
                >
                  ACC-PY-001 (Python)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary rounded-pill py-1 px-3"
                  onClick={() => handleSimulateScan("ACC-PY-002")}
                >
                  ACC-PY-002 (Python)
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary rounded-pill py-1 px-3"
                  onClick={() => handleSimulateScan("ACC-CC-001")}
                >
                  ACC-CC-001 (Clean Code)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Identification Result Card */}
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 p-4 h-100 bg-white">
            <h5 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <Layers size={18} className="text-primary" />
              <span>Scanned Title Identification</span>
            </h5>

            {loading ? (
              <div className="d-flex flex-column align-items-center justify-content-center py-5">
                <div className="spinner-border text-primary mb-2" role="status"></div>
                <small className="text-muted">Resolving optical barcode against catalogue database...</small>
              </div>
            ) : scannedResult ? (
              <div>
                <div className="alert alert-success d-flex align-items-center gap-2 small py-2 px-3 rounded-3 mb-3">
                  <CheckCircle size={16} className="flex-shrink-0" />
                  <span>Accession code <strong className="font-monospace">{scannedResult.code}</strong> successfully identified!</span>
                </div>

                {scannedResult.book ? (
                  <div className="p-3 bg-light rounded-3 border">
                    <span className="badge badge-blue mb-2">
                      {scannedResult.book.category_name || "General"}
                    </span>
                    <h5 className="fw-bold text-dark mb-1">{scannedResult.book.title}</h5>
                    {scannedResult.book.subtitle && (
                      <p className="text-muted small mb-2">{scannedResult.book.subtitle}</p>
                    )}

                    <div className="small text-muted mb-3 border-top pt-2">
                      <div className="mb-1"><strong>ISBN:</strong> <code>{scannedResult.book.isbn}</code></div>
                      <div className="mb-1"><strong>Rack Location:</strong> {scannedResult.book.shelf_location || "Central Stacks"}</div>
                      <div>
                        <strong>Availability:</strong>{" "}
                        <span className="badge badge-success-soft">
                          {scannedResult.book.available_copies} of {scannedResult.book.total_copies} on shelf
                        </span>
                      </div>
                    </div>

                    <div className="d-flex gap-2">
                      <Link
                        to="/circulation/desk"
                        className="btn btn-primary btn-sm flex-grow-1 rounded-3 fw-semibold"
                      >
                        Issue Copy at Desk
                      </Link>
                      <Link
                        to={`/books/${scannedResult.book.book_id}`}
                        className="btn btn-outline-primary btn-sm rounded-3"
                      >
                        View Full Details
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted small">
                    Barcode scanned, but no corresponding book record was found in database.
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-5 text-muted">
                <Scan size={44} className="text-muted mb-2 opacity-50" />
                <h6 className="fw-semibold text-dark">Awaiting Scanner Input</h6>
                <p className="small mb-0">Use the station on the left or click a test barcode pill.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
