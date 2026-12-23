import axios from "axios";

// Pharma API client. In dev it uses a RELATIVE baseURL so requests go through the
// Vite dev-server proxy (and a single Cloudflare tunnel URL). In a deployed build
// (Vercel) a relative path would hit the static host, so use the same absolute
// backend base as the patient app (VITE_API_URL, else the Render backend).
const PHARMA_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/pharma`
  : import.meta.env.PROD
    ? "https://sedhealthcare-backend.onrender.com/api/pharma"
    : "/api/pharma";

const pharmaApi = axios.create({
  baseURL: PHARMA_BASE,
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
