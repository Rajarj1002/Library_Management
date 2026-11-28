import api from "./api";

export const circulationService = {
  issueBook: (accession_number, register_number, notes) =>
    api.post("/circulation/issue", { accession_number, register_number, notes }),
  returnBook: (accession_number, notes) =>
    api.post("/circulation/return", { accession_number, notes }),
  renewBook: (issue_id) => api.post(`/circulation/renew/${issue_id}`),
  getMyLoans: () => api.get("/circulation/my-loans"),
  getActiveLoans: () => api.get("/circulation/active"),
};

export default circulationService;

