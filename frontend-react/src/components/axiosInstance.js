import axios from "axios";

const baseUrl = import.meta.env.VITE_BACKEND_BASE_API;
const axiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

// Client-side TTL cache & request deduplication for public catalog GET requests
const CATALOG_CACHE_TTL_MS = 2 * 60 * 1000;
const responseCache = new Map();
const inFlightRequests = new Map();

const isCacheableCatalogUrl = (url = "") =>
  url.startsWith("/categories/") ||
  url.startsWith("/posters/") ||
  url.startsWith("/products/");

const originalGet = axiosInstance.get.bind(axiosInstance);
axiosInstance.get = function cachedGet(url, config) {
  if (!config?.params && isCacheableCatalogUrl(url)) {
    const cached = responseCache.get(url);
    if (cached && Date.now() - cached.ts < CATALOG_CACHE_TTL_MS) {
      return Promise.resolve(cached.response);
    }
    if (inFlightRequests.has(url)) {
      return inFlightRequests.get(url);
    }
    const req = originalGet(url, config)
      .then((res) => {
        responseCache.set(url, { ts: Date.now(), response: res });
        inFlightRequests.delete(url);
        return res;
      })
      .catch((err) => {
        inFlightRequests.delete(url);
        throw err;
      });
    inFlightRequests.set(url, req);
    return req;
  }
  return originalGet(url, config);
};

const originalPost = axiosInstance.post.bind(axiosInstance);
axiosInstance.post = function invalidatingPost(url, data, config) {
  if (
    typeof url === "string" &&
    (url.includes("/reviews/") || url.includes("/orders/"))
  ) {
    for (const key of responseCache.keys()) {
      if (key.startsWith("/products/")) responseCache.delete(key);
    }
  }
  return originalPost(url, data, config);
};

// Request interceptor
axiosInstance.interceptors.request.use(
  function (config) {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

// Response interceptor with safe refresh token rotation
axiosInstance.interceptors.response.use(
  function (response) {
    return response;
  },
  async function (error) {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("token/refresh")
    ) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) {
        try {
          const response = await axiosInstance.post("token/refresh/", {
            refresh: refreshToken,
          });
          localStorage.setItem("accessToken", response.data.access);
          if (response.data.refresh) {
            localStorage.setItem("refreshToken", response.data.refresh);
          }
          originalRequest.headers["Authorization"] = `Bearer ${response.data.access}`;
          return axiosInstance(originalRequest);
        } catch {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
        }
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
