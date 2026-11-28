import React, { useState, useEffect } from "react";
import api from "../../services/api";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, PieChart as PieIcon, BarChart2, BookOpen, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import DashboardCard from "../../components/DashboardCard";

const BLUE_PALETTE = [
  "#1d4ed8", // Deep royal blue
  "#3b82f6", // Vibrant blue
  "#0ea5e9", // Sky blue
  "#06b6d4", // Cyan
  "#6366f1", // Indigo
  "#2563eb", // Blue-600
  "#93c5fd", // Light blue
];

export default function ReportsAnalytics() {
  const [summary, setSummary] = useState(null);
  const [popularBooks, setPopularBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/reports/summary"),
      api.get("/reports/popular-books"),
      api.get("/reports/category-distribution"),
    ])
      .then(([sumRes, popRes, catRes]) => {
        if (sumRes.data.success) setSummary(sumRes.data.data);
        if (popRes.data.success) setPopularBooks(popRes.data.data);
        if (catRes.data.success) setCategories(catRes.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center py-5">
        <div className="spinner-border text-primary mb-2" role="status"></div>
        <small className="text-muted">Aggregating circulation data and analytics...</small>
      </div>
    );
  }

  return (
    <div>
      {/* Header Banner */}
      <div className="card bg-white border-0 shadow-sm p-4 mb-4" style={{ borderLeft: "5px solid var(--primary-blue) !important" }}>
        <div className="d-flex align-items-center gap-2 mb-1">
          <span className="badge badge-blue">Circulation Intelligence</span>
        </div>
        <h3 className="fw-bold text-dark mb-1" style={{ letterSpacing: "-0.02em" }}>
          Reports & Circulation Analytics
        </h3>
        <p className="text-muted small mb-0">
          Visual insights into borrowing velocity, student demand patterns, and subject-wise collection volume
        </p>
      </div>

      {/* Summary KPI row */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Total Circulation Volume"
            value={summary?.total_transactions ?? 0}
            icon={<TrendingUp size={20} />}
            color="blue"
            subtitle="Historical loan transactions"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Active Loan Volume"
            value={summary?.active_loans ?? 0}
            icon={<Clock size={20} />}
            color="info"
            subtitle="Books currently in student hands"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Returned Books"
            value={summary?.returned_loans ?? 0}
            icon={<CheckCircle size={20} />}
            color="success"
            subtitle="Completed safe returns"
          />
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <DashboardCard
            title="Overdue Ratio"
            value={summary?.overdue_loans ?? 0}
            icon={<AlertTriangle size={20} />}
            color="danger"
            subtitle="Books requiring return follow-up"
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 p-4 h-100 bg-white">
            <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <BarChart2 size={18} className="text-primary" />
              <span>Most Borrowed Book Titles</span>
            </h6>
            <div style={{ width: "100%", height: 280 }}>
              {popularBooks.length === 0 ? (
                <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted small">
                  <BookOpen size={32} className="mb-2 text-muted" />
                  No borrowing records available to chart.
                </div>
              ) : (
                <ResponsiveContainer>
                  <BarChart data={popularBooks} margin={{ top: 10, right: 10, left: -20, bottom: 25 }}>
                    <XAxis
                      dataKey="title"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #bfdbfe",
                        boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                      }}
                    />
                    <Bar dataKey="borrow_count" name="Times Borrowed" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 p-4 h-100 bg-white">
            <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
              <PieIcon size={18} className="text-primary" />
              <span>Subject Category Distribution</span>
            </h6>
            <div style={{ width: "100%", height: 280 }}>
              {categories.length === 0 ? (
                <div className="d-flex flex-column align-items-center justify-content-center h-100 text-muted small">
                  No category distribution data.
                </div>
              ) : (
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="count"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      outerRadius={85}
                      innerRadius={45}
                      paddingAngle={3}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {categories.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={BLUE_PALETTE[index % BLUE_PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #bfdbfe",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
