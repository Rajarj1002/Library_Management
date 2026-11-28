import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Shield, Clock, Search, RefreshCw } from "lucide-react";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchLogs = () => {
    setLoading(true);
    api
      .get("/audit-logs")
      .then((res) => {
        if (res.data.success) {
          setLogs(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      (l.user_email && l.user_email.toLowerCase().includes(search.toLowerCase())) ||
      (l.table_name && l.table_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Compliance Trail</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Security & Audit Trail
            </h3>
            <p className="text-muted small mb-0">
              Immutable activity logging for governance, transactions, authentication, and access tracking
            </p>
          </div>
          <button onClick={fetchLogs} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh Trail</span>
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="card shadow-sm border-0 p-3 mb-4 bg-white">
        <div className="input-group">
          <span className="input-group-text bg-white text-muted">
            <Search size={16} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Filter audit logs by action, user account, or entity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Log ID</th>
                <th>Timestamp</th>
                <th>User Actor</th>
                <th>Action</th>
                <th>Target Entity</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading audit trail...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted small">
                    <Shield size={32} className="mx-auto d-block mb-2 text-muted opacity-50" />
                    No audit records matching query.
                  </td>
                </tr>
              ) : (
                filtered.map((log) => (
                  <tr key={log.log_id}>
                    <td><span className="badge badge-blue">#{log.log_id}</span></td>
                    <td className="small text-muted">{log.created_at?.replace("T", " ").slice(0, 19)}</td>
                    <td className="fw-medium text-dark">{log.user_email || "System"}</td>
                    <td>
                      <span className="badge badge-blue">
                        {log.action}
                      </span>
                    </td>
                    <td>
                      <code className="text-primary">{log.table_name || "-"}</code>{" "}
                      {log.record_id ? <span className="small text-muted">(#{log.record_id})</span> : ""}
                    </td>
                    <td className="small text-muted font-monospace">{log.ip_address || "127.0.0.1"}</td>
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
