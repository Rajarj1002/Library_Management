import api from "./api";

export const reservationService = {
  create: (book_id) => api.post("/reservations", { book_id }),
  getAll: (book_id) => api.get("/reservations", { params: { book_id } }),
  getMy: () => api.get("/reservations/my-reservations"),
  cancel: (id) => api.delete(`/reservations/${id}`),
};

export default reservationService;

