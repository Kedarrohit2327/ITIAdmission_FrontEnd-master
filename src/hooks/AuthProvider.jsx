import { createContext, useContext, useState, useEffect, useRef, useCallback } from "react";
import { accountServices } from "../api/services/account/accountService";
import { setAccessToken } from "../api/axios/tokenStore";
import { getCurrentIstTimeStamp } from "../utils/datetimeService";
import { encryptData, decryptData } from "../utils/encryptionService";

const AuthContext = createContext(null);
const SESSION_TIMEOUT = Number(import.meta.env.VITE_SESSION_TIMEOUT) || 1800000; // 30 min
const WARNING_TIME = Number(import.meta.env.VITE_WARNING_TIME) || 300000; // 5 min

export function AuthProvider({ children, onLogout }) {
    const [userInfo, setUserInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showWarning, setShowWarning] = useState(false);
    const warningTimerRef = useRef(null);
    const logoutTimerRef = useRef(null);
    const activityDebounceRef = useRef(null);
    const userInfoRef = useRef(userInfo);

    useEffect(() => {
        userInfoRef.current = userInfo;
    }, [userInfo]);

    const clearTimers = useCallback(() => {
        if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
        if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
        if (activityDebounceRef.current) {
            clearTimeout(activityDebounceRef.current);
            activityDebounceRef.current = null;
        }
    }, []);

    const updateLastActive = useCallback(() => {
        sessionStorage.setItem("lastActive", getCurrentIstTimeStamp().toString());
    }, []);

    const clearSession = useCallback(async (callApi = true) => {
        if (callApi) {
            try {
                const currentUser = userInfoRef.current;
                if (currentUser) {
                    await accountServices.userLogoutApi({
                        UserId: currentUser.UserId,
                        LoggedInSessionId: currentUser.LoggedInSessionId,
                    });
                }
            } catch (e) {
                console.error("Logout API failed", e);
            }
        }

        clearTimers();
        setUserInfo(null);
        setShowWarning(false);
        sessionStorage.removeItem("userInfo");
        sessionStorage.removeItem("lastActive");
        sessionStorage.removeItem("sessionWarning");

        // Notify EntityProvider to clear its state and session keys
        onLogout?.();
    }, [clearTimers, onLogout]);

    const startTimers = useCallback(() => {
        clearTimers();

        const warningDelay = Math.max(SESSION_TIMEOUT - WARNING_TIME, 0);

        warningTimerRef.current = setTimeout(() => {
            setShowWarning(true);
            sessionStorage.setItem("sessionWarning", "true");
        }, warningDelay);

        logoutTimerRef.current = setTimeout(() => {
            clearSession(true);
        }, SESSION_TIMEOUT);
    }, [clearTimers, clearSession]);

    // Activity handler — uses ref for showWarning to avoid re-creating on every render
    const showWarningRef = useRef(showWarning);
    useEffect(() => {
        showWarningRef.current = showWarning;
    }, [showWarning]);

    const handleActivity = useCallback(() => {
        if (!userInfoRef.current) return;
        if (showWarningRef.current) return;
        if (activityDebounceRef.current) return;

        activityDebounceRef.current = setTimeout(() => {
            if (!userInfoRef.current) return;
            updateLastActive();
            setShowWarning(false);
            startTimers();
            activityDebounceRef.current = null;
        }, 1000);
    }, [updateLastActive, startTimers]);

    // Restore session on mount
    useEffect(() => {
        const storedEncryptedUserInfo = sessionStorage.getItem("userInfo");
        const lastActive = Number(sessionStorage.getItem("lastActive")) || Number(getCurrentIstTimeStamp().toString());

        if (storedEncryptedUserInfo && lastActive) {
            const timeSinceActive = getCurrentIstTimeStamp() - lastActive;
            const expired = timeSinceActive > SESSION_TIMEOUT;

            if (!expired) {
                const decryptedUserInfo = decryptData(storedEncryptedUserInfo);
                const parsedUserInfo = JSON.parse(decryptedUserInfo);

                // Clean UserLoginId to remove any extra quotes
                parsedUserInfo.UserLoginId = parsedUserInfo.UserLoginId?.toString().replace(/^"|"$/g, "").trim();

                setUserInfo(parsedUserInfo);
                updateLastActive();
                startTimers();

                const warningThreshold = SESSION_TIMEOUT - WARNING_TIME;
                if (timeSinceActive >= warningThreshold) {
                    setShowWarning(true);
                    sessionStorage.setItem("sessionWarning", "true");
                } else {
                    sessionStorage.removeItem("sessionWarning");
                    setShowWarning(false);
                }
            } else {
                clearSession(false); // session expired, no need to call API
            }
        } else {
            sessionStorage.removeItem("sessionWarning");
        }

        setLoading(false);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Multi-tab sync
    useEffect(() => {
        const onStorageChange = (event) => {
            if (event.key === "userInfo" && event.newValue === null) {
                clearSession(false); // another tab logged out, no need to call API again
            }
            if (event.key === "lastActive") {
                setShowWarning(false);
                startTimers();
            }
            if (event.key === "sessionWarning") {
                setShowWarning(event.newValue === "true");
            }
        };

        window.addEventListener("storage", onStorageChange);
        return () => window.removeEventListener("storage", onStorageChange);
    }, [clearSession, startTimers]);

    // Activity tracking
    useEffect(() => {
        if (!userInfo) return;

        const events = ["mousedown", "keydown", "scroll", "touchstart"];
        events.forEach((e) => window.addEventListener(e, handleActivity));
        return () => {
            events.forEach((e) => window.removeEventListener(e, handleActivity));
        };
    }, [userInfo, handleActivity]);

    // Visibility check (laptop sleep / tab switch back)
    useEffect(() => {
        const handleVisibility = () => {
            if (document.visibilityState === "visible") {
                const lastActive = Number(sessionStorage.getItem("lastActive"));
                if (lastActive && getCurrentIstTimeStamp() - lastActive > SESSION_TIMEOUT) {
                    clearSession(true);
                }
            }
        };

        // Fixed: was "visibilityChange" (wrong), correct is "visibilitychange"
        document.addEventListener("visibilitychange", handleVisibility);
        return () => document.removeEventListener("visibilitychange", handleVisibility);
    }, [clearSession]);

    const login = useCallback((userData) => {
        updateLastActive();

        // Clean UserLoginId to remove any extra quotes
        const cleanedUserData = {
            ...userData,
            UserLoginId: userData.UserLoginId?.toString().replace(/^"|"$/g, "").trim(),
        };

        setUserInfo(cleanedUserData);
        setAccessToken(userData.AccessToken, userData.AccessTokenExpiresDateTime);

        const jsonUserInfo = JSON.stringify(cleanedUserData);
        const encryptedUserInfo = encryptData(jsonUserInfo);
        sessionStorage.setItem("userInfo", encryptedUserInfo);

        startTimers();
    }, [updateLastActive, startTimers]);

    const logout = useCallback(() => {
        clearSession(true);
    }, [clearSession]);

    const extendSession = useCallback(() => {
        setShowWarning(false);
        sessionStorage.removeItem("sessionWarning");
        updateLastActive();
        startTimers();
    }, [updateLastActive, startTimers]);

    return (
        <AuthContext
            value={{
                isLoggedIn: !!userInfo,
                userInfo,
                loading,
                showWarning,
                login,
                logout,
                extendSession,
                clearSession,
            }}
        >
            {children}
        </AuthContext>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}