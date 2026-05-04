import { jwtDecode } from "jwt-decode";
import { v4 as uuidv4 } from "uuid";
import { navigateTo } from "./navigatorSingleton";
import { encryptData, decryptData } from "../../utils/encryptionService";
import {
  getIstDateTime,
  getCurrentIstTimeStamp,
  getTimeDifferenceInSeconds,
  getTimeStamp,
} from "../../utils/datetimeService";

// ============================================================================
// CONSTANTS
// ============================================================================

const ENCRYPTED_AUTH_KEY = "auth_state";
const AUTH_EVENT = "auth_event";
const _channel =
  typeof BroadcastChannel !== "undefined"
    ? new BroadcastChannel("token_refresh")
    : null;

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

let _refreshTimer = null;
let _listeners = new Set();
let _refreshPromise = null;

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
// DEVICE FINGERPRINT
// ============================================================================

// Generate a comprehensive browser fingerprint for device binding
export const generateDeviceFingerprint = () => {
  const components = [
    navigator.userAgent,
    navigator.language,
    navigator.languages?.join(",") || "",
    screen.colorDepth,
    screen.width + "x" + screen.height,
    screen.availWidth + "x" + screen.availHeight,
    new Date().getTimezoneOffset(),
    !!window.sessionStorage,
    !!window.localStorage,
    navigator.hardwareConcurrency || 0,
    navigator.platform,
    navigator.maxTouchPoints || 0,
  ];

  return btoa(components.join("|"));
};

// ============================================================================
// SECURE STORAGE ACCESS
// ============================================================================

// Get decrypted auth state from session storage
const getAuthState = () => {
  try {
    const encryptedData = sessionStorage.getItem(ENCRYPTED_AUTH_KEY);
    if (!encryptedData) return null;

    const decryptedData = decryptData(encryptedData);
    if (!decryptedData) return null;

    const state = JSON.parse(decryptedData);

    // Validate state structure
    if (!state || typeof state !== "object") {
      return null;
    }

    return state;
  } catch (error) {
    return null;
  }
};

// Set encrypted auth state in session storage
const setAuthState = (state) => {
  try {
    if (!state) {
      sessionStorage.removeItem(ENCRYPTED_AUTH_KEY);
      return;
    }

    const jsonStr = JSON.stringify(state);
    const encryptedData = encryptData(jsonStr);
    sessionStorage.setItem(ENCRYPTED_AUTH_KEY, encryptedData);
  } catch (error) {
    throw error;
  }
};

// Clear all auth state
const clearAuthState = () => {
  sessionStorage.removeItem(ENCRYPTED_AUTH_KEY);
};

// ============================================================================
// EVENT NOTIFICATION
// ============================================================================

const notifyListeners = (event, payload = {}) => {
  _listeners.forEach((fn) => {
    try {
      fn(event, payload);
    } catch (error) {
    }
  });
};

// ============================================================================
// DEVICE MANAGEMENT
// ============================================================================

// Get or create device ID with fingerprint validation
export const getDeviceId = () => {
  const state = getAuthState();
  const currentFingerprint = generateDeviceFingerprint();

  // Check if device exists and fingerprint matches
  if (state?.deviceId && state?.deviceFingerprint) {
    if (state.deviceFingerprint !== currentFingerprint) {
      notifyListeners("DEVICE_FINGERPRINT_MISMATCH", {
        oldFingerprint: state.deviceFingerprint,
        newFingerprint: currentFingerprint,
      });

      // Clear state for security
      clearAuthState();
      return createNewDevice(currentFingerprint);
    }

    return state.deviceId;
  }

  // Create new device
  return createNewDevice(currentFingerprint);
};

const createNewDevice = (fingerprint) => {
  let deviceId;
  try {
    deviceId = crypto.randomUUID();
  } catch {
    deviceId = uuidv4();
  }

  const newState = {
    deviceId,
    deviceFingerprint: fingerprint,
  };

  setAuthState(newState);

  notifyListeners("DEVICE_REGISTERED", {
    deviceId,
    fingerprint,
  });

  return deviceId;
};

// Validate device binding
export const validateDeviceBinding = () => {
  const state = getAuthState();
  if (!state?.deviceFingerprint) return false;

  const currentFingerprint = generateDeviceFingerprint();
  const isValid = state.deviceFingerprint === currentFingerprint;

  if (!isValid) {
    notifyListeners("DEVICE_VALIDATION_FAILED", {
      storedFingerprint: state.deviceFingerprint,
      currentFingerprint,
    });
  }

  return isValid;
};

// ============================================================================
// TOKEN VALIDATION
// ============================================================================

// Validate JWT token structure and ownership
export const validateTokenOwnership = (
  token,
  expectedUserId = null,
  expectedDeviceId = null,
) => {
  try {
    const decoded = jwtDecode(token);

    // 1. Check token structure
    if (!decoded.userId || !decoded.exp) {
      return false;
    }

    // 2. Check expiration (comparing Unix timestamps)
    const nowTimestamp = Math.floor(getCurrentIstTimeStamp() / 1000);
    if (decoded.exp < nowTimestamp) {
      return false;
    }

    // 3. Check issued-at is reasonable
    if (decoded.iat && decoded.iat > nowTimestamp + 60) {
      return false;
    }

    // 4. Validate user Id if provided
    if (expectedUserId && decoded.userId !== expectedUserId) {
      notifyListeners("TOKEN_USER_MISMATCH", {
        expected: expectedUserId,
        actual: decoded.userId,
      });
      return false;
    }

    // 5. Validate device Id if provided
    if (
      expectedDeviceId &&
      decoded.deviceId &&
      decoded.deviceId !== expectedDeviceId
    ) {
      notifyListeners("TOKEN_DEVICE_MISMATCH", {
        expected: expectedDeviceId,
        actual: decoded.deviceId,
      });
      return false;
    }

    return true;
  } catch (error) {
    return false;
  }
};

// Validate currently stored token
export const validateCurrentToken = () => {
  const state = getAuthState();

  if (!state?.accessToken) {
    return false;
  }

  const isValid = validateTokenOwnership(
    state.accessToken,
    state.userId,
    state.deviceId,
  );

  if (!isValid) {
    notifyListeners("CURRENT_TOKEN_INVALID", {});
    invalidateSession("token_validation_failed");
  }

  return isValid;
};

// ============================================================================
// TOKEN STORAGE
// ============================================================================

// Store access token with validation
export const setAccessToken = (token, expiresAt) => {
  try {
    const decoded = jwtDecode(token);

    // Validate token structure
    if (!decoded.userId) {
      throw new Error("Invalid token structure: missing userId");
    }

    const currentState = getAuthState();
    const currentDeviceId = currentState?.deviceId || getDeviceId();

    // Validation flags
    const validateOwnership =
      import.meta.env.VITE_VALIDATE_TOKEN_OWNERSHIP_ENABLED === "true";
    const validateDevice =
      import.meta.env.VITE_VALIDATE_DEVICE_BINDING_ENABLED === "true";

    // Check user ID consistency
    if (
      validateOwnership &&
      currentState?.userId &&
      currentState.userId !== decoded.userId
    ) {
      invalidateSession("user_id_mismatch");
      notifyListeners("SECURITY_VIOLATION", {
        type: "USER_ID_MISMATCH",
        expected: currentState.userId,
        actual: decoded.userId,
      });
      throw new Error("User ID mismatch");
    }

    // Check device ID binding
    if (
      validateDevice &&
      decoded.deviceId &&
      decoded.deviceId !== currentDeviceId
    ) {
      invalidateSession("device_id_mismatch");
      notifyListeners("SECURITY_VIOLATION", {
        type: "DEVICE_ID_MISMATCH",
        expected: currentDeviceId,
        actual: decoded.deviceId,
      });
      throw new Error("Device ID mismatch");
    }

    // Create new auth state
    const newState = {
      accessToken: token,
      userId: decoded.userId,
      deviceId: currentDeviceId,
      deviceFingerprint:
        currentState?.deviceFingerprint || generateDeviceFingerprint(),
      expiresAt: expiresAt,
      issuedAt: getIstDateTime(),
    };

    // Store encrypted state
    setAuthState(newState);

    // Schedule silent refresh
    scheduleSilentRefresh(expiresAt);

    // Notify listeners
    notifyListeners("ACCESS_TOKEN_SET", {
      userId: decoded.userId,
      deviceId: currentDeviceId,
      expiresAt,
    });

    return true;
  } catch (error) {
    notifyListeners("TOKEN_SET_FAILED", { error: error.message });
    throw error;
  }
};

// Get access token from encrypted storage
export const getAccessToken = () => {
  const state = getAuthState();
  return state?.accessToken || null;
};

// Get current user ID
export const getCurrentUserId = () => {
  const state = getAuthState();
  return state?.userId || null;
};

// Get current device ID
export const getCurrentDeviceId = () => {
  const state = getAuthState();
  return state?.deviceId || null;
};

// Get current device fingerprint
export const getCurrentDeviceFingerprint = () => {
  const state = getAuthState();
  return state?.deviceFingerprint || null;
};

// Get token expiration date (IST datetime string)
export const getTokenExpiresAt = () => {
  const state = getAuthState();
  return state?.expiresAt || null;
};

// Check if token is expired or about to expire
export const isTokenExpired = (bufferSeconds = 60) => {
  const expiresAt = getTokenExpiresAt();
  if (!expiresAt) return true;

  const currentTime = getIstDateTime();
  const timeDiff = getTimeDifferenceInSeconds(expiresAt, currentTime);

  // If expiry time is in the past or within buffer, consider expired
  return timeDiff <= bufferSeconds;
};

// Get time remaining until token expires (in seconds)
export const getTokenTimeRemaining = () => {
  const expiresAt = getTokenExpiresAt();
  if (!expiresAt) return 0;

  const expiryTimestamp = getTimeStamp(expiresAt);
  const currentTimestamp = getCurrentIstTimeStamp();

  const remaining = Math.floor((expiryTimestamp - currentTimestamp) / 1000);

  return Math.max(0, remaining);
};

// Get complete auth state (for debugging)
export const getAuthInfo = () => {
  const state = getAuthState();
  if (!state) return null;

  return {
    userId: state.userId,
    deviceId: state.deviceId,
    deviceFingerprint: state.deviceFingerprint,
    expiresAt: state.expiresAt,
    issuedAt: state.issuedAt,
    hasToken: !!state.accessToken,
    isExpired: isTokenExpired(),
    timeRemaining: getTokenTimeRemaining(),
  };
};

// Clear access token
export const clearAccessToken = () => {
  clearAuthState();
  clearTimeout(_refreshTimer);
  notifyListeners("ACCESS_TOKEN_CLEARED", {});
};

// Get Csrf token
export const getCsrfToken = () => {
  if (typeof document === "undefined") return null;

  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
};

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

// Invalidate current session
export const invalidateSession = (reason = "unknown") => {
  clearAuthState();
  clearTimeout(_refreshTimer);

  _refreshPromise = null;

  notifyListeners("SESSION_INVALIDATED", { reason });
};

// ============================================================================
// SHARED REFRESH MUTEX
// ============================================================================

// ✅ CHANGE 4: getOrStartRefresh — the central mutex for all refresh calls.
//
// BEFORE: Three code paths (scheduleSilentRefresh, manualRefresh, and the
// interceptor's attemptTokenRefresh) each made their own independent HTTP call
// to /account/refresh. If any two fired simultaneously they sent the same
// refresh token cookie, the DB revoked it on the first call, and the second
// call triggered the "Token replay detected" error which killed the entire
// token family and logged the user out.
//
// AFTER: All three paths call getOrStartRefresh(fn). If no refresh is in
// progress, it starts one and stores the promise. If one is already in
// progress, it returns the SAME promise — so the second caller simply awaits
// the result of the already-running refresh instead of making a new HTTP call.
// Only one cookie is ever consumed per rotation cycle.
export const getOrStartRefresh = (refreshFn) => {
  if (_refreshPromise) {
    return _refreshPromise;
  }

  _refreshPromise = refreshFn().finally(() => {
    _refreshPromise = null;
  });

  return _refreshPromise;
};

// ============================================================================
// SILENT REFRESH
// ============================================================================

// Schedule silent token refresh
export const scheduleSilentRefresh = (expiresAt) => {
  clearTimeout(_refreshTimer);

  const expiresIn = getTimeDifferenceInSeconds(expiresAt, getIstDateTime());

  // Refresh 60 seconds before expiry
  const refreshTime = Math.max((expiresIn - 60) * 1000, 0);

  _refreshTimer = setTimeout(async () => {
    const refreshCallId = generateRequestId();


    try {
      notifyListeners("SILENT_REFRESH_STARTED", {});

      // ✅ CHANGE 5: Broadcast to other tabs that this tab is starting a refresh.
      // Other tabs receive this and cancel their own pending silent timers,
      // preventing two tabs from simultaneously rotating the same cookie.
      _channel?.postMessage({ type: "REFRESH_STARTED" });

      // Dynamic import to avoid circular dependency
      const axios = (await import("./axios.js")).default;

      // ✅ CHANGE 6: Silent refresh now goes through getOrStartRefresh.
      // BEFORE: axios.post(...) was called directly — no mutex, no deduplication.
      // AFTER: wrapped in getOrStartRefresh so it joins any in-flight refresh
      // instead of firing a second HTTP call with the same cookie.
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

        const newExpiry = response.data.Data.AccessTokenExpiresDateTime;
        setAccessToken(
          response.data.Data.AccessToken,
          newExpiry,
        );

      });

      // ✅ CHANGE 7: Broadcast completion so other tabs know the cookie has
      // rotated. They don't need to act on this — their next 401 will
      // naturally trigger the interceptor which will fetch the new token.
      _channel?.postMessage({ type: "REFRESH_DONE" });

      notifyListeners("SILENT_REFRESH_SUCCESS", {});
    } catch (error) {
      notifyListeners("SILENT_REFRESH_FAILED", { error });
      _channel?.postMessage({ type: "REFRESH_FAILED" });
      invalidateSession("silent_refresh_failed");
      navigateTo("/");
    }
  }, refreshTime);
};

// Manually trigger token refresh
export const manualRefresh = async () => {
  clearTimeout(_refreshTimer);

  const refreshCallId = generateRequestId();
  const callerStack = new Error().stack
    ?.split("\n")
    .slice(2, 5)
    .map((l) => l.trim())
    .join(" → ");


  try {
    notifyListeners("MANUAL_REFRESH_STARTED", {});

    const axios = (await import("./axios.js")).default;

    // ✅ CHANGE 8: manualRefresh now goes through getOrStartRefresh.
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

      const newExpiry = response.data.Data.AccessTokenExpiresDateTime;
      setAccessToken(response.data.Data.AccessToken, newExpiry);

    });

    notifyListeners("MANUAL_REFRESH_SUCCESS", {});
    return true;
  } catch (error) {
    notifyListeners("MANUAL_REFRESH_FAILED", { error });
    invalidateSession("manual_refresh_failed");
    return false;
  }
};

// ============================================================================
// CROSS-TAB SYNC — BroadcastChannel listener
// ============================================================================

// ✅ CHANGE 9: Listen for refresh events broadcast by other tabs.
// When another tab signals REFRESH_STARTED, this tab cancels its own pending
// silent refresh timer. The other tab will rotate the cookie; this tab's next
// request will either succeed with the old access token (still valid) or get a
// 401 which the interceptor handles cleanly by calling getOrStartRefresh.
if (_channel) {
  _channel.addEventListener("message", (e) => {
    switch (e.data?.type) {
      case "REFRESH_STARTED":
        // Another tab is refreshing — cancel our pending silent timer to avoid
        // sending a second rotation request with the same cookie.
        clearTimeout(_refreshTimer);
        _refreshTimer = null;
        break;

      case "REFRESH_DONE":
        // The other tab successfully rotated the token. Our access token in
        // sessionStorage is still valid for now; when it expires the interceptor
        // will handle it. No action needed here.
        notifyListeners("CROSS_TAB_REFRESH_DONE", {});
        break;

      case "REFRESH_FAILED":
        // The other tab's refresh failed — they will redirect to "/".
        // We should invalidate our session too so the user isn't left in a
        // broken half-authenticated state on this tab.
        invalidateSession("cross_tab_refresh_failed");
        navigateTo("/");
        break;
    }
  });
}

// ============================================================================
// MULTI-TAB SYNC — localStorage broadcast (login/logout events)
// ============================================================================

//Broadcast auth event to other tabs
const broadcastAuthEvent = (eventType, payload = {}) => {
  try {
    localStorage.setItem(
      AUTH_EVENT,
      JSON.stringify({
        type: eventType,
        payload,
        timestamp: getCurrentIstTimeStamp(),
      }),
    );

    // Clear after broadcast
    setTimeout(() => localStorage.removeItem(AUTH_EVENT), 100);
  } catch (error) {
  }
};

// Broadcast logout to other tabs
export const broadcastLogout = (reason = "user_initiated") => {
  broadcastAuthEvent("LOGOUT", { reason });
  notifyListeners("LOGOUT_BROADCASTED", { reason });
};

// Broadcast login to other tabs
export const broadcastLogin = () => {
  const userId = getCurrentUserId();
  broadcastAuthEvent("LOGIN", {
    userId,
    timestamp: getCurrentIstTimeStamp(),
  });
  notifyListeners("LOGIN_BROADCASTED", { userId });
};

// Listen for auth events from other tabs
export const listenAuthEvents = (callback) => {
  const handleStorageEvent = (event) => {
    if (event.key === AUTH_EVENT && event.newValue) {
      try {
        const data = JSON.parse(event.newValue);

        // Notify local listeners
        notifyListeners("CROSS_TAB_EVENT", data);

        // Execute callback
        callback(data);
      } catch (error) {
      }
    }
  };

  window.addEventListener("storage", handleStorageEvent);

  // Return cleanup function
  return () => window.removeEventListener("storage", handleStorageEvent);
};

// ============================================================================
// EVENT SUBSCRIPTION
// ============================================================================

/*
 * Subscribe to token lifecycle events
 * Events:
 * - ACCESS_TOKEN_SET
 * - ACCESS_TOKEN_CLEARED
 * - TOKEN_SET_FAILED
 * - SESSION_INVALIDATED
 * - SILENT_REFRESH_STARTED
 * - SILENT_REFRESH_SUCCESS
 * - SILENT_REFRESH_FAILED
 * - MANUAL_REFRESH_STARTED
 * - MANUAL_REFRESH_SUCCESS
 * - MANUAL_REFRESH_FAILED
 * - DEVICE_REGISTERED
 * - DEVICE_FINGERPRINT_MISMATCH
 * - DEVICE_VALIDATION_FAILED
 * - TOKEN_USER_MISMATCH
 * - TOKEN_DEVICE_MISMATCH
 * - CURRENT_TOKEN_INVALID
 * - SECURITY_VIOLATION
 * - CROSS_TAB_EVENT
 * - CROSS_TAB_REFRESH_DONE      ← new
 * - LOGOUT_BROADCASTED
 * - LOGIN_BROADCASTED
 */
export const onTokenEvent = (listener) => {
  _listeners.add(listener);
  return () => _listeners.delete(listener);
};