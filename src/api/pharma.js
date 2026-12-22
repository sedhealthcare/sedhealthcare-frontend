import axios from "axios";

// Pharma API client. Uses a RELATIVE baseURL so requests go through the Vite dev
// server proxy (and a single tunnel URL). Separate token/storage from patient auth.
const pharmaApi = axios.create({
  baseURL: "/api/pharma",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  timeout: 60000,
});

pharmaApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("pharmaToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

pharmaApi.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    // 401 invalid session, 440 idle timeout, 423 locked → back to pharma login
    if (status === 401 || status === 440) {
      localStorage.removeItem("pharmaToken");
      localStorage.removeItem("pharmaUser");
      if (!location.pathname.startsWith("/pharma/login")) location.href = "/pharma/login";
    }
    return Promise.reject(err);
  }
);

// Normalise an axios error into a readable message.
export const errMsg = (e) => e?.response?.data?.message || e?.message || "Request failed";

// Upload helper (multipart) using the pharma token.
export const pharmaUpload = (path, formData) =>
  pharmaApi.post(path, formData, { headers: { "Content-Type": "multipart/form-data" } });

export default pharmaApi;
