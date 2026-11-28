import api from "./api";

export const authService = {
  login: (email, password) => api.post("/auth/login", { email, password }),
  register: (studentData) => api.post("/auth/register", studentData),
  getMe: () => api.get("/auth/me"),
  createLibrarian: (data) => api.post("/auth/librarians", data),
};

export default authService;

