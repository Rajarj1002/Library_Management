import React from "react";
import { Link } from "react-router-dom";
import { BookOpen, CheckCircle, XCircle, ArrowRight, Bookmark } from "lucide-react";

export default function BookCard({ book, onReserve }) {
  const isAvailable = book.available_copies > 0;

  return (
    <div className="card h-100 p-3 card-interactive border d-flex flex-column bg-white shadow-sm">
      {/* Category & Availability Badges */}
      <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
        <span className="badge badge-blue text-truncate" style={{ maxWidth: "160px" }}>
          {book.category_name || "General Collection"}
        </span>
        {isAvailable ? (
          <span className="badge badge-success-soft d-flex align-items-center gap-1">
            <CheckCircle size={12} />
            <span>{book.available_copies} / {book.total_copies} Available</span>
          </span>
        ) : (
          <span className="badge badge-danger-soft d-flex align-items-center gap-1">
            <XCircle size={12} />
            <span>Checked Out</span>
          </span>
        )}
      </div>

      {/* Book Title & Subtitle */}
      <h5 className="fw-bold text-dark mb-1 mt-1 text-truncate-2" style={{ lineHeight: "1.3" }}>
        {book.title}
      </h5>
      {book.subtitle && <p className="text-muted small mb-2 text-truncate">{book.subtitle}</p>}

      {/* Metadata */}
      <div className="mt-auto pt-3 border-top small text-muted">
        <div className="text-truncate mb-1">
          <strong className="text-dark">Author:</strong> {book.authors?.map((a) => a.name).join(", ") || "Unknown"}
        </div>
        <div className="d-flex justify-content-between mb-1">
          <span><strong className="text-dark">ISBN:</strong> <code>{book.isbn}</code></span>
        </div>
        <div>
          <strong className="text-dark">Shelf:</strong> {book.shelf_location || "Central Stacks"}
        </div>
      </div>

      {/* Physical Copies Accession numbers if provided */}
      {book.copies && book.copies.length > 0 && (
        <div className="mt-2 pt-2 border-top">
          <span className="text-muted d-block small mb-1" style={{ fontSize: "11px", fontWeight: "600" }}>
            Accession IDs:
          </span>
          <div className="d-flex flex-wrap gap-1">
            {book.copies.slice(0, 4).map((c) => (
              <span
                key={c.copy_id}
                className={`badge ${
                  c.status === "available" ? "badge-success-soft" : "bg-light text-secondary border"
                }`}
                style={{ fontSize: "11px" }}
              >
                {c.accession_number}
              </span>
            ))}
            {book.copies.length > 4 && (
              <span className="badge bg-light text-muted border" style={{ fontSize: "11px" }}>
                +{book.copies.length - 4} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-3 pt-2 d-flex gap-2">
        <Link
          to={`/books/${book.book_id}`}
          className="btn btn-outline-primary btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1"
        >
          <span>View Details</span>
          <ArrowRight size={14} />
        </Link>
        {!isAvailable && onReserve && (
          <button
            onClick={() => onReserve(book.book_id)}
            className="btn btn-warning btn-sm d-flex align-items-center gap-1 text-dark fw-semibold"
            title="Reserve next available copy"
          >
            <Bookmark size={14} />
            <span>Reserve</span>
          </button>
        )}
      </div>
    </div>
  );
}
