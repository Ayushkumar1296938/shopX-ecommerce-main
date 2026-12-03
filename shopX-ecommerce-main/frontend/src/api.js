import axios from "axios";

const rawBaseUrl =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const normalizedBaseUrl = (() => {
  const trimmed = String(rawBaseUrl).trim().replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
})();

const resolveAuthToken = () => {
  const directToken = localStorage.getItem("token");
  if (directToken) return directToken.replace(/^"|"$/g, "");

  for (const key of ["user", "userInfo", "authUser"]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const nestedToken =
        parsed?.token || parsed?.accessToken || parsed?.data?.token;
      if (nestedToken) return String(nestedToken).replace(/^"|"$/g, "");
    } catch {
      // Ignore malformed JSON in storage
    }
  }

  return "";
};

const API = axios.create({
  baseURL: normalizedBaseUrl,
});

API.interceptors.request.use((config) => {
  const token = resolveAuthToken();
  const method = config.method?.toLowerCase();
  const url = config.url || "";

  const isPublicProductRead =
    method === "get" && url.startsWith("/products");

  if (token && !isPublicProductRead) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;
