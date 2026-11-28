import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("smart_lib_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("smart_lib_token"));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) {
      // Validate current profile on initial mount
      api
        .get("/auth/me")
        .then((res) => {
          if (res.data.success) {
            setUser(res.data.data);
            localStorage.setItem("smart_lib_user", JSON.stringify(res.data.data));
          }
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      if (res.data.success) {
        const { access_token, user: loggedUser } = res.data.data;
        setToken(access_token);
        setUser(loggedUser);
        localStorage.setItem("smart_lib_token", access_token);
        localStorage.setItem("smart_lib_user", JSON.stringify(loggedUser));
        return { success: true, user: loggedUser };
      }
      return { success: false, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Login failed. Please check credentials.",
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (studentData) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/register", studentData);
      return { success: res.data.success, message: res.data.message };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Registration failed.",
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("smart_lib_token");
    localStorage.removeItem("smart_lib_user");
  };

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === "admin",
    isLibrarian: user?.role === "librarian",
    isStudent: user?.role === "student",
    isStaff: user?.role === "admin" || user?.role === "librarian",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);

