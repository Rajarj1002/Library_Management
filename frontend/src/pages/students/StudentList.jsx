import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { Users, Search, RefreshCw } from "lucide-react";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchStudents = () => {
    setLoading(true);
    api
      .get("/students", { params: { search } })
      .then((res) => {
        if (res.data.success) {
          setStudents(res.data.data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const delay = setTimeout(fetchStudents, 300);
    return () => clearTimeout(delay);
  }, [search]);

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="badge badge-blue">Patron Registry</span>
            </div>
            <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
              Student Member Directory
            </h3>
            <p className="text-muted small mb-0">
              Enrolled students, academic departments, active borrow limits, and current checkouts
            </p>
          </div>
          <button onClick={fetchStudents} className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1 rounded-pill">
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="card shadow-sm border-0 p-3 mb-4 bg-white">
        <div className="input-group">
          <span className="input-group-text bg-white text-muted">
            <Search size={16} />
          </span>
          <input
            type="text"
            className="form-control"
            placeholder="Search student by name, register ID, or department..."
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
                <th>Register No.</th>
                <th>Full Name</th>
                <th>Department</th>
                <th>Course / Degree</th>
                <th>Year</th>
                <th>Active Loans</th>
                <th>Quota Limit</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Searching student directory...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted small">
                    <Users size={32} className="mx-auto d-block mb-2 text-muted opacity-50" />
                    No registered students found matching query.
                  </td>
                </tr>
              ) : (
                students.map((stu) => (
                  <tr key={stu.student_id}>
                    <td><span className="badge badge-blue font-monospace">{stu.register_number}</span></td>
                    <td className="fw-semibold text-dark">{stu.student_name}</td>
                    <td>{stu.department}</td>
                    <td className="small text-muted">{stu.course}</td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        Year {stu.year_of_study}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          stu.active_borrow_count > 0 ? "badge-blue" : "bg-light text-secondary border"
                        }`}
                      >
                        {stu.active_borrow_count} books
                      </span>
                    </td>
                    <td className="small text-muted">Max {stu.max_borrow_limit} books</td>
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
