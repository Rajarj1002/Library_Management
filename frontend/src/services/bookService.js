import api from "./api";

export const bookService = {
  getAll: (params) => api.get("/books", { params }),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post("/books", data),
  getCategories: () => api.get("/books/meta/categories"),
  getAuthors: () => api.get("/books/meta/authors"),
  getPublishers: () => api.get("/books/meta/publishers"),
};

export default bookService;

