import axios from "axios";
import {
    requestInterceptor,
    requestErrorInterceptor,
    responseInterceptor,
    responseErrorInterceptor,
} from "./interceptors";

// Create axios instance
const apiClientIti = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL_ITI,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
    withCredentials: true, // critical: sends HttpOnly refresh-token cookie
});

// Register interceptors
// Request: runs BEFORE the network call
apiClientIti.interceptors.request.use(requestInterceptor, requestErrorInterceptor);

// Response: runs AFTER the network call (or on error)
apiClientIti.interceptors.response.use(
    responseInterceptor,
    responseErrorInterceptor,
);

export default apiClientIti;
