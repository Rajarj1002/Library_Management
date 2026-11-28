import React from "react";

export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel, confirmText = "Confirm", cancelText = "Cancel", isDanger = false }) {
  if (!isOpen) return null;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
      <div className="modal-dialog modal-dialog-centered modal-sm">
        <div className="modal-content border-0 shadow">
          <div className="modal-header">
            <h6 className="modal-title fw-bold text-dark">{title}</h6>
            <button type="button" className="btn-close" onClick={onCancel}></button>
          </div>
          <div className="modal-body small text-muted">
            {message}
          </div>
          <div className="modal-footer py-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
              {cancelText}
            </button>
            <button
              type="button"
              className={`btn btn-sm fw-semibold ${isDanger ? "btn-danger" : "btn-primary"}`}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

