import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

export default function MainLayout() {
  return (
    <div className="d-flex flex-column min-vh-100" style={{ backgroundColor: "var(--bg-page)" }}>
      <Navbar />
      <div className="d-flex flex-grow-1">
        <Sidebar />
        <main className="flex-grow-1 p-3 p-md-4 overflow-auto d-flex flex-column" style={{ minWidth: 0 }}>
          <div className="flex-grow-1 mb-4 animate-fade-in">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>
    </div>
  );
}
