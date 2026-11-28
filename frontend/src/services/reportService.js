import api from "./api";

export const reportService = {
  getSummary: () => api.get("/reports/summary"),
  getPopularBooks: () => api.get("/reports/popular-books"),
  getCategories: () => api.get("/reports/category-distribution"),
  getOverdue: () => api.get("/reports/overdue"),
};

export default reportService;

