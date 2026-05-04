import axios from "axios";
import {
  requestInterceptor,
  requestErrorInterceptor,
  responseInterceptor,
  responseErrorInterceptor,
} from "./interceptors";

// Create axios instance
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true, // critical: sends HttpOnly refresh-token cookie
});

// Register interceptors
// Request: runs BEFORE the network call
apiClient.interceptors.request.use(requestInterceptor, requestErrorInterceptor);

// Response: runs AFTER the network call (or on error)
apiClient.interceptors.response.use(
  responseInterceptor,
  responseErrorInterceptor,
);

export default apiClient;
