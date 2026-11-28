import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { BookOpen, LogIn, AlertCircle, Shield, BookMarked, GraduationCap, Lock, Mail } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    const res = await login(email, password);
    if (res.success) {
      if (res.user.role === "admin") navigate("/admin/dashboard");
      else if (res.user.role === "librarian") navigate("/librarian/dashboard");
      else navigate("/student/dashboard");
    } else {
      setErrorMsg(res.message);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg("");
  };

  return (
    <div className="auth-wrapper d-flex align-items-center justify-content-center min-vh-100 py-5 px-3">
      <div
        className="card border-0 p-4 p-sm-5 bg-white shadow-lg animate-fade-in"
        style={{ maxWidth: "460px", width: "100%", borderRadius: "16px" }}
      >
        {/* Header with Icon */}
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-4 mb-3"
            style={{
              width: "64px",
              height: "64px",
              background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
              boxShadow: "0 8px 16px rgba(29, 78, 216, 0.25)",
            }}
          >
            <BookOpen size={32} className="text-white" />
          </div>
          <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
            Smart Library System
          </h3>
          <p className="text-muted small mb-0">Sign in to manage circulation, loans, and catalogue</p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            className="alert alert-danger d-flex align-items-center gap-2 py-2 px-3 small rounded-3 mb-3"
            role="alert"
          >
            <AlertCircle size={16} className="flex-shrink-0" />
            <div>{errorMsg}</div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-secondary">Email Address</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0 text-muted">
                <Mail size={16} />
              </span>
              <input
                type="email"
                className="form-control border-start-0 ps-0"
                placeholder="name@library.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label small fw-semibold text-secondary mb-0">Password</label>
            </div>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0 text-muted">
                <Lock size={16} />
              </span>
              <input
                type="password"
                className="form-control border-start-0 ps-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold rounded-3"
            disabled={loading}
          >
            <LogIn size={18} />
            <span>{loading ? "Authenticating..." : "Sign In to Portal"}</span>
          </button>
        </form>

        {/* Demo Logins */}
        <div className="mt-4 pt-3 border-top">
          <small className="text-muted d-block text-center mb-2 fw-semibold" style={{ fontSize: "0.75rem" }}>
            ONE-CLICK DEMO ACCOUNTS
          </small>
          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary flex-grow-1 d-flex flex-column align-items-center py-2 px-1 rounded-3"
              onClick={() => fillDemo("admin@library.com", "Admin@123")}
              title="Login as Administrator"
            >
              <Shield size={16} className="mb-1 text-primary" />
              <span style={{ fontSize: "0.75rem" }}>Admin</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary flex-grow-1 d-flex flex-column align-items-center py-2 px-1 rounded-3"
              onClick={() => fillDemo("librarian@library.com", "Librarian@123")}
              title="Login as Librarian"
            >
              <BookMarked size={16} className="mb-1 text-primary" />
              <span style={{ fontSize: "0.75rem" }}>Librarian</span>
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-primary flex-grow-1 d-flex flex-column align-items-center py-2 px-1 rounded-3"
              onClick={() => fillDemo("student1@college.edu", "Student@123")}
              title="Login as Student"
            >
              <GraduationCap size={16} className="mb-1 text-primary" />
              <span style={{ fontSize: "0.75rem" }}>Student</span>
            </button>
          </div>
        </div>

        {/* Registration Link */}
        <div className="mt-4 text-center">
          <span className="small text-muted">New student member? </span>
          <Link to="/register" className="small fw-bold text-primary text-decoration-none">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
}
