import api from "./api";

export const studentService = {
  getAll: (search) => api.get("/students", { params: { search } }),
  getById: (id) => api.get(`/students/${id}`),
  toggleStatus: (id) => api.patch(`/students/${id}/status`),
};

export default studentService;

