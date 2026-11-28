import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Users, CheckCircle, XCircle, RefreshCw } from "lucide-react";

export default function UserManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    api
      .get("/students")
      .then((res) => {
        if (res.data.success) {
          setStudents(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggle = async (studentId) => {
    try {
      const res = await api.patch(`/students/${studentId}/status`);
      if (res.data.success) {
        fetchUsers();
      }
    } catch (err) {
      alert("Failed to toggle status.");
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Membership Governance</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Student Member Accounts
            </h3>
            <p className="text-muted small mb-0">
              Manage enrolled student accounts, borrowing privileges, status activation, and account audits
            </p>
          </div>
          <button onClick={fetchUsers} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="card shadow-sm border-0 p-3 bg-white">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead>
              <tr>
                <th>Register No.</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>Active Loans</th>
                <th>Membership</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading student accounts...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted small">
                    <Users size={32} className="mx-auto d-block mb-2 text-muted opacity-50" />
                    No registered student accounts found.
                  </td>
                </tr>
              ) : (
                students.map((stu) => (
                  <tr key={stu.student_id}>
                    <td><span className="badge badge-blue font-monospace">{stu.register_number}</span></td>
                    <td className="fw-semibold text-dark">{stu.student_name}</td>
                    <td>{stu.department}</td>
                    <td><span className="badge bg-light text-dark border">Year {stu.year_of_study}</span></td>
                    <td>
                      <span className="badge badge-blue">
                        {stu.active_borrow_count} / {stu.max_borrow_limit}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-success-soft">
                        Active
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-primary btn-sm rounded-pill py-1 px-3"
                        onClick={() => handleToggle(stu.student_id)}
                      >
                        Toggle Status
                      </button>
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
