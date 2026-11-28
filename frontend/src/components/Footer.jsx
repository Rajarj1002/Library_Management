import React from "react";
import { BookOpen } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-white border-top py-3 text-center text-muted small mt-auto">
      <div className="container d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
        <div className="d-flex align-items-center gap-2">
          <BookOpen size={16} className="text-primary" />
          <span className="fw-semibold text-dark">Smart Library Management System</span>
          <span className="text-muted d-none d-md-inline">&bull; Pre-Final Year Academic Project</span>
        </div>
        <div className="text-muted" style={{ fontSize: "0.8rem" }}>
          &copy; {new Date().getFullYear()} All Rights Reserved &bull; Powered by Flask & React
        </div>
      </div>
    </footer>
  );
}
