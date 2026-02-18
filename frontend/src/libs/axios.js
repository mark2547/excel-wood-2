import axios from "axios";

// API Configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8181/api";
export const BASE_URL =
  import.meta.env.VITE_BASE_URL || "http://localhost:8181";

// Create Axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // For HttpOnly cookies
  timeout: 30000, // 30 seconds
  headers: {
    "Content-Type": "application/json",
  },
});

// Create multipart instance
const axiosMultipartInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000, // 60 seconds for file uploads
  // Don't set Content-Type here, let browser set it with boundary
  transformRequest: [
    (data) => {
      // Don't transform FormData - let it pass through as-is
      if (data instanceof FormData) {
        return data;
      }
      // For non-FormData, stringify to JSON
      return JSON.stringify(data);
    },
  ],
});

// Add response interceptor to handle 401 errors globally
const setupInterceptors = () => {
  const interceptor = (error) => {
    if (error.response?.status === 401) {
      // Token expired or not authenticated
      // Check if on public pages (no need to redirect)
      const publicPaths = ["/", "/login", "/login/central", "/login/facility"];
      const isPublicPage = publicPaths.some(
        (path) => window.location.pathname === path
      );

      // Check if already on login page to prevent infinite loop
      if (!isPublicPage) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  };

  axiosInstance.interceptors.response.use(undefined, interceptor);
  axiosMultipartInstance.interceptors.response.use(undefined, interceptor);
};

// Initialize interceptors
setupInterceptors();

/**
 * API Client for JSON requests
 */
export const apiClient = async (endpoint, options = {}) => {
  const {
    method = "GET",
    body,
    data,
    params,
    headers = {},
    responseType = "json",
  } = options;

  try {
    const response = await axiosInstance({
      method,
      url: endpoint,
      data: data || body, // Support both 'data' and 'body' for compatibility
      params,
      headers,
      responseType,
    });
    return response.data;
  } catch (error) {
    // Only log errors that are not 401 on public pages
    if (!(error.response?.status === 401 && ["/", "/login", "/login/central", "/login/facility"].includes(window.location.pathname))) {
      console.error("API CLIENT ERROR:", error);
    }
    throw error;
  }
};

/**
 * API Client for multipart/form-data requests (file uploads)
 */
export const apiMultipart = async (endpoint, options = {}) => {
  const { method = "POST", body, params, headers = {}, timeout } = options;

  // Ensure FormData is being sent
  let requestBody = body;
  if (!(body instanceof FormData)) {
    console.warn(
      "apiMultipart called with non-FormData body, converting to FormData"
    );
    const formData = new FormData();
    Object.keys(body).forEach((key) => {
      formData.append(key, body[key]);
    });
    requestBody = formData;
  }

  const response = await axiosMultipartInstance({
    method,
    url: endpoint,
    data: requestBody,
    params,
    headers: {
      ...headers,
      // Don't set Content-Type manually - let browser set it with boundary
    },
    timeout: timeout || 60000,
  });

  return response.data;
};

/**
 * Convenience methods
 */
export const api = {
  get: (endpoint, params) => apiClient(endpoint, { method: "GET", params }),
  post: (endpoint, data) => apiClient(endpoint, { method: "POST", body: data }),
  put: (endpoint, data) => apiClient(endpoint, { method: "PUT", body: data }),
  patch: (endpoint, data) =>
    apiClient(endpoint, { method: "PATCH", body: data }),
  delete: (endpoint) => apiClient(endpoint, { method: "DELETE" }),
  upload: (endpoint, formData, options = {}) =>
    apiMultipart(endpoint, { method: "POST", body: formData, ...options }),
};

export default api;
