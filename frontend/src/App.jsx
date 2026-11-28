import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layouts/MainLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageLibrarians from "./pages/admin/ManageLibrarians";
import UserManagement from "./pages/admin/UserManagement";
import SystemSettings from "./pages/admin/SystemSettings";
import AuditLogs from "./pages/admin/AuditLogs";

import LibrarianDashboard from "./pages/librarian/LibrarianDashboard";
import CirculationDesk from "./pages/librarian/CirculationDesk";
import ScannerPage from "./pages/librarian/ScannerPage";
import ReservationQueue from "./pages/reservations/ReservationQueue";
import StudentList from "./pages/students/StudentList";
import FinesManagement from "./pages/librarian/FinesManagement";

import StudentDashboard from "./pages/student/StudentDashboard";
import MyReservations from "./pages/student/MyReservations";

import BookList from "./pages/books/BookList";
import BookDetail from "./pages/books/BookDetail";
import ReportsAnalytics from "./pages/reports/ReportsAnalytics";

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  if (user.role === "librarian") return <Navigate to="/librarian/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Root redirect */}
            <Route path="/" element={<RootRedirect />} />

            {/* Protected Main Application Layout */}
            <Route
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              {/* Catalog */}
              <Route path="/books" element={<BookList />} />
              <Route path="/books/:id" element={<BookDetail />} />

              {/* Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/librarians"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <ManageLibrarians />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <UserManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <SystemSettings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute allowedRoles={["admin"]}>
                    <AuditLogs />
                  </ProtectedRoute>
                }
              />

              {/* Librarian / Staff Routes */}
              <Route
                path="/librarian/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <LibrarianDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/circulation/desk"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <CirculationDesk />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/circulation/scanner"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <ScannerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/circulation/reservations"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <ReservationQueue />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/circulation/students"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <StudentList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/fines"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <FinesManagement />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute allowedRoles={["librarian", "admin"]}>
                    <ReportsAnalytics />
                  </ProtectedRoute>
                }
              />

              {/* Student Routes */}
              <Route
                path="/student/dashboard"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/my-loans"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <StudentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/my-reservations"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <MyReservations />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/student/my-fines"
                element={
                  <ProtectedRoute allowedRoles={["student"]}>
                    <FinesManagement />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
