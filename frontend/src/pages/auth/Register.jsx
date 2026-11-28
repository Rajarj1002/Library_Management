import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { UserPlus, AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";

export default function Register() {
  const [formData, setFormData] = useState({
    student_name: "",
    email: "",
    register_number: "",
    department: "Computer Science & Engineering",
    course: "B.E. CSE",
    year_of_study: 3,
    phone: "",
    address: "",
    password: "",
  });

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const res = await register(formData);
    if (res.success) {
      setSuccessMsg(res.message);
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="auth-wrapper d-flex align-items-center justify-content-center min-vh-100 py-5 px-3">
      <div
        className="card border-0 p-4 p-sm-5 bg-white shadow-lg animate-fade-in"
        style={{ maxWidth: "640px", width: "100%", borderRadius: "16px" }}
      >
        <div className="mb-3">
          <Link to="/login" className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1 rounded-pill">
            <ArrowLeft size={14} />
            <span>Back to Sign In</span>
          </Link>
        </div>

        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-4 mb-3"
            style={{
              width: "60px",
              height: "60px",
              background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
              boxShadow: "0 8px 16px rgba(29, 78, 216, 0.25)",
            }}
          >
            <UserPlus size={30} className="text-white" />
          </div>
          <h4 className="fw-bold text-dark mb-1">Student Portal Enrollment</h4>
          <p className="text-muted small mb-0">Create your library member account to borrow books and manage waitlists</p>
        </div>

        {errorMsg && (
          <div className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-3" role="alert">
            <AlertCircle size={16} className="flex-shrink-0" />
            <div>{errorMsg}</div>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-3" role="alert">
            <CheckCircle size={16} className="flex-shrink-0" />
            <div>{successMsg}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Full Name *</label>
            <input
              type="text"
              name="student_name"
              className="form-control"
              placeholder="e.g. John Doe"
              required
              value={formData.student_name}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Register Number *</label>
            <input
              type="text"
              name="register_number"
              className="form-control"
              placeholder="e.g. 2026CSE042"
              required
              value={formData.register_number}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Email Address *</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="student@college.edu"
              required
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Password *</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="••••••••"
              required
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Department *</label>
            <select
              name="department"
              className="form-select"
              value={formData.department}
              onChange={handleChange}
            >
              <option value="Computer Science & Engineering">Computer Science & Engineering</option>
              <option value="Information Technology">Information Technology</option>
              <option value="Electronics & Communication">Electronics & Communication</option>
              <option value="Mechanical Engineering">Mechanical Engineering</option>
              <option value="Civil Engineering">Civil Engineering</option>
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Course / Degree *</label>
            <input
              type="text"
              name="course"
              className="form-control"
              value={formData.course}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Year of Study *</label>
            <select
              name="year_of_study"
              className="form-select"
              value={formData.year_of_study}
              onChange={handleChange}
            >
              <option value={1}>1st Year (Fresher)</option>
              <option value={2}>2nd Year (Sophomore)</option>
              <option value={3}>3rd Year (Junior)</option>
              <option value={4}>4th Year (Senior)</option>
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-semibold text-secondary">Phone Contact</label>
            <input
              type="tel"
              name="phone"
              className="form-control"
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={handleChange}
            />
          </div>

          <div className="col-12 mt-4">
            <button
              type="submit"
              className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold rounded-3"
              disabled={loading}
            >
              <UserPlus size={18} />
              <span>{loading ? "Enrolling..." : "Submit Enrollment"}</span>
            </button>
          </div>
        </form>

        <div className="text-center mt-3 pt-2 border-top">
          <span className="small text-muted">Already registered? </span>
          <Link to="/login" className="small fw-semibold text-primary text-decoration-none">
            Sign In to your account
          </Link>
        </div>
      </div>
    </div>
  );
}
