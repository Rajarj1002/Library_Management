import api from "./api";

export const paymentService = {
  getFines: (status) => api.get("/fines", { params: { status } }),
  getMyFines: () => api.get("/fines/my-fines"),
  payFine: (fine_id, amount, payment_method) =>
    api.post(`/fines/${fine_id}/pay`, { amount, payment_method }),
  waiveFine: (fine_id, reason) => api.post(`/fines/${fine_id}/waive`, { reason }),
};

export default paymentService;

