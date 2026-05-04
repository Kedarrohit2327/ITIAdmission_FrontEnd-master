import {
  getAccessToken,
  setAccessToken,
  invalidateSession,
  getDeviceId,
  validateTokenOwnership,
  getCurrentUserId,
  validateDeviceBinding,
  validateCurrentToken,
  isTokenExpired,
  getTokenTimeRemaining,
  manualRefresh,
  onTokenEvent,
  getCsrfToken,
  // ✅ CHANGE 1: Import getOrStartRefresh — the shared refresh mutex.
  // BEFORE: attemptTokenRefresh made its own independent axios.post call to
  // /account/refresh with no awareness of concurrent refresh attempts from
  // the silent timer (scheduleSilentRefresh) or manualRefresh.
  // AFTER: all three paths funnel through getOrStartRefresh, which ensures
  // only one HTTP call reaches the server per rotation cycle. Any concurrent
  // caller receives the same in-flight promise and waits for its result.
  getOrStartRefresh,
} from "./tokenStore";
import { v4 as uuidv4 } from "uuid";
import { navigateTo } from "./navigatorSingleton";
import { isPayloadEncryptionEnabled } from "./cryptoKey";
import { encryptPayload } from "./encryptPayload";
import { decryptPayload } from "./decryptPayload";
import { getIstDateTime } from "../../utils/datetimeService";
import { normalizeApiError } from "../../api/axios/errorNormalizer";
import { notify } from "../../utils/notificationService";
import { logError } from "../../utils/errorLogger";

// ============================================================================
// SHARED STATE
// ============================================================================

// ✅ CHANGE 2: _isRefreshing and _requestQueue are now kept here ONLY for
// queue management (holding concurrent API requests while a refresh is running).
// They are no longer responsible for preventing duplicate refresh HTTP calls —
// that responsibility moved to getOrStartRefresh in tokenStore.js.
//
// BEFORE: _isRefreshing was the only guard against duplicate refreshes, but it
// only covered the 401 interceptor path. The silent timer and manualRefresh in
// tokenStore.js never checked it, so they could race past it freely.
// AFTER: getOrStartRefresh is the single source of truth for "is a refresh in
// flight". _isRefreshing here purely gates whether new 401 failures get queued
// or immediately trigger the (now-mutex-protected) refresh.
let _isRefreshing = false;
const _requestQueue = [];

// ============================================================================
// TOKEN EVENT MONITORING
// ============================================================================

// Listen to token store events for better debugging and monitoring
onTokenEvent((event, payload) => {
  switch (event) {
    case "SECURITY_VIOLATION":
      logError(`Security violation: ${payload.type}`, "SECURITY", payload);
      break;
    case "TOKEN_USER_MISMATCH":
    case "TOKEN_DEVICE_MISMATCH":
      logError(`Token mismatch detected: ${event}`, "SECURITY", payload);
      break;
    case "DEVICE_FINGERPRINT_MISMATCH":
      logError("Device fingerprint changed", "SECURITY", payload);
      break;
    case "SILENT_REFRESH_FAILED":
      logError("Silent token refresh failed", "AUTH", payload);
      break;
  }
});

// ============================================================================
// REQUEST ID GENERATION
// ============================================================================

const generateRequestId = () => {
  try {
    return crypto.randomUUID();
  } catch {
    return uuidv4();
  }
};

// ============================================================================
// REQUEST INTERCEPTOR
// ============================================================================

// Request interceptor - success
export const requestInterceptor = async (config) => {
  const requestId = generateRequestId();
  const method = config.method?.toLowerCase();
  const token = getAccessToken();
  const userId = getCurrentUserId();

  try {
    // 1. Skip csrf only for GET / login / public
    if (

      method !== "get" &&
      !config.url?.includes("/account/") &&
      !config.url?.includes("/otp/") &&
      !config.url?.includes("/base/") &&
      !config.url?.includes("/candidate/registration") &&
      !config.url?.includes("/candidate/check-iti-data") &&
      !config.url?.includes("/public/")
    ) {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        config.headers["X-CSRF-Token"] = csrfToken;
      }
    }

    // 2. Skip interceptor logic for refresh endpoint
    if (config._skipInterceptorRefresh) {
      config.headers["X-Request-Id"] = requestId;
      config.headers["X-Device-Id"] = getDeviceId();
      if (userId) {
        config.headers["X-User-Id"] = userId;
      }

      return config;
    }

    // 3. Pre-emptive token refresh if expiring soon
    if (token && import.meta.env.VITE_ENABLE_PREEMPTIVE_REFRESH === "true") {
      const timeRemaining = getTokenTimeRemaining();
      if (timeRemaining > 0 && timeRemaining < 120 && !_isRefreshing) {
        // Token expires in less than 2 minutes - refresh proactively
        try {
          // ✅ CHANGE 3: manualRefresh already uses getOrStartRefresh internally.
          // If a silent timer refresh fired at the same moment this preemptive
          // check ran (the original race condition), both previously made
          // independent HTTP calls. Now manualRefresh joins the existing
          // in-flight promise from the timer — zero extra HTTP calls.
          await manualRefresh();
        } catch (error) {
          logError(error, "Preemptive refresh failed");
          // Continue with existing token
        }
      }
    }

    // 4. Validate device binding before each request
    if (
      token &&
      import.meta.env.VITE_VALIDATE_DEVICE_BINDING_ENABLED === "true"
    ) {
      if (!validateDeviceBinding()) {
        logError("Device binding validation failed", "SECURITY", {
          requestId,
          url: config.url,
        });
        invalidateSession("device_binding_failed");
        navigateTo("/");
        return Promise.reject(new Error("Device binding validation failed"));
      }
    }

    // 5. Validate current token (comprehensive check)
    if (
      token &&
      import.meta.env.VITE_VALIDATE_TOKEN_OWNERSHIP_ENABLED === "true"
    ) {
      if (!validateCurrentToken()) {
        logError("Token validation failed before request", "SECURITY", {
          requestId,
          url: config.url,
        });
        invalidateSession("token_validation_failed");
        navigateTo("/");
        return Promise.reject(new Error("Token validation failed"));
      }
    }

    // 6. Attach access token
    if (token) {
      // Check if token is expired
      if (isTokenExpired(0)) {
        // Token is already expired
        logError("Token expired before request", "AUTH", {
          requestId,
          url: config.url,
        });
        invalidateSession("token_expired");
        navigateTo("/");
        return Promise.reject(new Error("Token expired"));
      }

      config.headers["Authorization"] = `Bearer ${token}`;
    } else {
      // No token available - redirect to login for protected routes
      if (
        !config.url?.includes("/menu/") &&
        !config.url?.includes("/public/") &&
        !config.url?.includes("/otp/") &&
        !config.url?.includes("/base/") &&
        !config.url?.includes("/candidate/register") &&
        !config.url?.includes("/candidate/check-iti-data") &&
        !config.url?.includes("/account/")
      ) {
        logError("No token available for protected route", "AUTH", {
          requestId,
          url: config.url,
        });
        navigateTo("/");
        return Promise.reject(new Error("No authentication token"));
      }
    }

    // 7. Attach security metadata
    config.headers["X-Request-Id"] = requestId;
    config.headers["X-Request-Timestamp"] = getIstDateTime(); // IST timestamp
    config.headers["X-Device-Id"] = getDeviceId();
    config.headers["X-Client-Version"] =
      import.meta.env.VITE_APP_VERSION || "1.0.0";

    // Optional: Add device info for server-side validation
    if (import.meta.env.VITE_SEND_DEVICE_INFO === "true") {
      config.headers["X-Device-Info"] = btoa(navigator.userAgent); // Base64 encoded
    }

    // Add user ID for server-side validation
    if (userId) {
      config.headers["X-User-Id"] = userId;
    }

    // 8. Encrypt payload if enabled
    if (isPayloadEncryptionEnabled() && config.data) {
      try {
        config.data = await encryptPayload(config.data);
        config.headers["X-Encrypted-Request"] = "true";
        config.headers["Content-Type"] = "application/json";
      } catch (error) {
        logError(error, "Encryption failure", {
          requestId,
          url: config.url,
        });
        throw error;
      }
    }

    return config;
  } catch (err) {
    logError(err, "Request interceptor crash", {
      requestId,
      url: config.url,
    });
    return Promise.reject(err);
  }
};

// Request interceptor - error
export const requestErrorInterceptor = (error) => {
  logError(error, "Request interceptor failure");
  return Promise.reject(error);
};

// ============================================================================
// RESPONSE INTERCEPTOR
// ============================================================================

// Response interceptor - success
export const responseInterceptor = async (response) => {
  try {
    // 1. Check if response is encrypted
    const isEncrypted =
      response.headers["x-encrypted-request"] === "true" ||
      response.headers["X-Encrypted-Request"] === "true";

    // 2. Decrypt if needed
    if (isEncrypted && response.data) {
      try {
        const decryptedData = await decryptPayload(response.data);

        if (decryptedData === null) {
          logError("Response decryption returned null", "SECURITY", {
            url: response.config?.url,
          });

          return Promise.reject({
            response: {
              status: 500,
              data: { message: "Response decryption failed" },
            },
          });
        }

        response.data = decryptedData;
      } catch (error) {
        logError(error, "Response decryption error", {
          url: response.config?.url,
        });

        return Promise.reject({
          response: {
            status: 500,
            data: { message: "Response decryption error" },
          },
        });
      }
    }

    // 3. Validate user ownership in response (if server sends it back)
    if (import.meta.env.VITE_VALIDATE_TOKEN_OWNERSHIP_ENABLED === "true") {
      if (response.data?.userId) {
        const expectedUserId = getCurrentUserId();
        if (expectedUserId && response.data.userId !== expectedUserId) {
          logError("Response userId mismatch - possible MITM", "SECURITY", {
            url: response.config?.url,
            expected: expectedUserId,
            actual: response.data.userId,
          });
          invalidateSession("response_user_mismatch");
          navigateTo("/");

          return Promise.reject({
            response: {
              status: 403,
              data: { message: "User validation failed" },
            },
          });
        }
      }
    }

    return response;
  } catch (err) {
    logError(err, "Response interceptor crash", {
      url: response.config?.url,
    });
    return Promise.reject(err);
  }
};

export const responseErrorInterceptor = async (error) => {
  const originalConfig = error.config || {};

  logError(error, "API response error", {
    url: originalConfig.url,
    method: originalConfig.method,
    status: error.response?.status,
  });

  // 1. Decrypt encrypted error response
  const isEncrypted =
    error.response?.headers?.["x-encrypted-request"] === "true" ||
    error.response?.headers?.["X-Encrypted-Request"] === "true";

  if (isEncrypted && error.response?.data) {
    try {
      const decrypted = await decryptPayload(error.response.data);
      error.response.data = decrypted;
    } catch (e) {
      logError(e, "Error decrypting error response");
    }
  }

  // 2. Normalize error
  const normalizedError = normalizeApiError(error);

  // 3. Handle 401 Unauthorized
  if (normalizedError.status === 401) {

    // 3a. If this is the refresh endpoint itself failing
    if (originalConfig.url?.includes("/account/refresh")) {
      invalidateSession("refresh_endpoint_failed");
      navigateTo("/");
      return Promise.reject(normalizedError);
    }

    // 3b. If this request already tried to refresh
    if (originalConfig._retry) {
      invalidateSession("retry_failed");
      navigateTo("/");
      return Promise.reject(normalizedError);
    }

    // 3c. If already refreshing, queue this request
    if (_isRefreshing) {
      return new Promise((resolve, reject) => {
        _requestQueue.push({ resolve, reject, config: originalConfig });
      });
    }

    // 3d. Start token refresh
    try {
      _isRefreshing = true;

      // ✅ CHANGE 4: attemptTokenRefresh now uses getOrStartRefresh internally.
      // This means if the silent timer or manualRefresh is already mid-flight
      // when this 401 handler fires, attemptTokenRefresh will join that
      // existing promise rather than issuing a second /account/refresh request.
      // The token rotation violation is prevented at the mutex level.
      await attemptTokenRefresh();

      // Refresh succeeded - retry original request
      originalConfig._retry = true;
      const newToken = getAccessToken();

      if (!newToken) {
        throw new Error("No token after refresh");
      }

      originalConfig.headers["Authorization"] = `Bearer ${newToken}`;

      // Re-import axios to avoid circular dependency
      const axios = (await import("./axiosIti")).default;

      return axios(originalConfig);
    } catch (refreshError) {
      logError(refreshError, "Token refresh failed");
      invalidateSession("refresh_failed");
      navigateTo("/");
      return Promise.reject(normalizedError);
    } finally {
      _isRefreshing = false;
    }
  }

  // 4. Handle 403 Forbidden (security violations from server)
  if (normalizedError.status === 403) {
    const errorCode = error.response?.data?.code;

    if (
      errorCode === "DEVICE_MISMATCH" ||
      errorCode === "SESSION_HIJACK" ||
      errorCode === "DEVICE_NOT_REGISTERED" ||
      errorCode === "TOKEN_REUSE" ||
      errorCode === "INVALID_DEVICE_BINDING"
    ) {
      notify("Security violation detected. Please login again.", "critical");
      logError(`Security violation: ${errorCode}`, "SECURITY", {
        url: originalConfig.url,
        code: errorCode,
      });
      invalidateSession(errorCode.toLowerCase());
      navigateTo("/");
      return Promise.reject(normalizedError);
    }

    notify("You don't have permission", "warning");
  }

  // 5. Handle 429 Rate Limiting
  if (normalizedError.status === 429) {
    const retryAfter = error.response?.headers?.["retry-after"];
    const message = retryAfter
      ? `Too many requests. Retry after ${retryAfter} seconds.`
      : "Too many requests. Please try again later.";
    notify(message, "warning");
  }

  // 6. Handle other error codes
  if (normalizedError.status >= 500) {
    notify("Server error occurred", "error");
  } else if (normalizedError.status === 400) {
    notify(normalizedError.message || "Invalid request", "warning");
  } else if (!normalizedError.status) {
    notify("Network error. Check connection.", "error");
  }

  return Promise.reject(normalizedError);
};

// ============================================================================
// TOKEN REFRESH
// ============================================================================

const attemptTokenRefresh = async () => {
  const refreshCallId = generateRequestId();
  const callerStack = new Error().stack
    ?.split("\n")
    .slice(2, 5)
    .map((l) => l.trim())
    .join(" → ");


  try {
    // Re-import axios to avoid circular dependency
    const axios = (await import("./axiosIti")).default;

    // ✅ CHANGE 5: Wrap the refresh HTTP call in getOrStartRefresh.
    //
    // BEFORE: This function made a direct axios.post to /account/refresh.
    // If the silent timer in tokenStore.js had already started a refresh,
    // this function would fire a second independent HTTP call — both carrying
    // the same refresh token cookie. The DB rotates on the first call and
    // marks the token revoked; the second call hits the revoked check and
    // triggers "TOKEN_REPLAY_ATTACK", revoking the entire token family.
    //
    // AFTER: getOrStartRefresh checks if _refreshPromise is already set.
    // If yes, this call joins the in-flight promise (no new HTTP request).
    // If no, it starts the refresh and stores the promise so future callers
    // can join it. The cookie is consumed exactly once per rotation.
    await getOrStartRefresh(async () => {
      const response = await axios.post(
        "/account/refresh",
        {},
        {
          withCredentials: true,
          headers: {
            Authorization: undefined,
            "X-Request-Id": generateRequestId(),
            "X-Device-Id": getDeviceId(),
            "X-Request-Timestamp": getIstDateTime(),
          },
          _skipInterceptorRefresh: true,
        },
      );

      const { AccessToken, AccessTokenExpiresDateTime } = response.data.Data;

      if (!AccessToken) {
        throw new Error("No access token in refresh response");
      }

      // Check for rotation violation (token reuse detection)
      if (response.data.rotationViolation) {
        logError("Refresh token reuse detected", "SECURITY");
        invalidateSession("rotation_reuse_detected");
        drainQueueWithError(
          new Error("Session invalidated: token reuse detected"),
        );
        navigateTo("/");
        return;
      }

      // Validate new access token before storing
      if (import.meta.env.VITE_VALIDATE_TOKEN_OWNERSHIP_ENABLED === "true") {
        const expectedUserId = getCurrentUserId();
        const expectedDeviceId = getDeviceId();

        if (
          !validateTokenOwnership(AccessToken, expectedUserId, expectedDeviceId)
        ) {
          logError("Invalid token received from refresh endpoint", "SECURITY");
          invalidateSession("refresh_token_invalid");
          drainQueueWithError(new Error("Invalid token from refresh"));
          navigateTo("/");
          return;
        }
      }

      // Store new access token
      setAccessToken(AccessToken, AccessTokenExpiresDateTime);

      // Drain the queue: retry all waiting requests
      await drainQueueWithSuccess();

    });
  } catch (err) {
    logError(err, "Token refresh failed");
    invalidateSession("refresh_failed");
    drainQueueWithError(err);
    throw err;
  }
};

// ============================================================================
// QUEUE MANAGEMENT
// ============================================================================

// Drain queue - success
const drainQueueWithSuccess = async () => {
  const axios = (await import("./axiosIti")).default;
  const token = getAccessToken();


  while (_requestQueue.length > 0) {
    const { resolve, reject, config } = _requestQueue.shift();

    config._retry = true;
    config.headers["Authorization"] = `Bearer ${token}`;

    try {
      const result = await axios(config);
      resolve(result);
    } catch (e) {
      reject(e);
    }
  }
};

// Drain queue - error
const drainQueueWithError = (error) => {

  while (_requestQueue.length > 0) {
    const { reject } = _requestQueue.shift();
    reject(error);
  }
};