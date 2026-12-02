import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import {
    API_BASE_URL,
    REFRESH_TIMEOUT_MS,
    fetchMe,
    googleLoginRequest,
    isRefreshRejected,
    loginRequest,
    logoutRequest,
    registerRequest,
} from "../lib/api";
import {
    clearTokens,
    getRefreshToken,
    setAccessToken,
    setRefreshToken,
} from "../lib/tokenStore";

const AuthContext = createContext(undefined);

function isTokenValid(token) {
    try {
        const { exp } = jwtDecode(token);
        return exp * 1000 > Date.now() + 5000; // 5s clock-skew buffer
    } catch {
        return false;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isInitializing, setIsInitializing] = useState(true);
    const bootRan = useRef(false);
    // revoke:false is for when the server has already invalidated the session (account deleted,
    // password changed): skipping the call avoids a pointless 401 and console error.
    const logout = useCallback(async ({ revoke = true } = {}) => {
        const refresh = getRefreshToken();
        if (revoke && refresh) {
            try {
                // Best-effort: blacklist the refresh token server-side so a copy that may
                // have leaked (e.g. via a browser history tool or shared machine) is dead too.
                await logoutRequest(refresh);
            } catch {
                // Token may already be expired/blacklisted — logging out client-side still
                // succeeds regardless.
            }
        }
        clearTokens();
        setUser(null);
        if ("caches" in window) {
            try {
                const names = await caches.keys();
                await Promise.all(names.map((name) => caches.delete(name)));
            } catch {
                // Ignore Cache Storage errors in restricted browsing contexts.
            }
        }
    }, []);

    const refreshUser = useCallback(async () => {
        const me = await fetchMe();
        setUser(me);
    }, []);

    // On boot: if we have a (still valid) refresh token in sessionStorage, silently
    // exchange it for a fresh access token and hydrate the user. No tokens are ever
    // written to localStorage, so there is nothing else to inspect here.
    useEffect(() => {
        if (bootRan.current) return;
        bootRan.current = true;
        (async () => {
            const refresh = getRefreshToken();
            if (!refresh || !isTokenValid(refresh)) {
                clearTokens();
                setIsInitializing(false);
                return;
            }
            // Two attempts: the first may hit a sleeping host. Only a server rejection of the
            // refresh token signs the user out; a network error keeps it for the next load.
            let ready = false;
            for (let attempt = 0; attempt < 2 && !ready; attempt++) {
                try {
                    const { data } = await axios.post(
                        `${API_BASE_URL}/account/login/refresh/`,
                        { refresh },
                        { timeout: REFRESH_TIMEOUT_MS }
                    );
                    setAccessToken(data.access);
                    if (data.refresh) setRefreshToken(data.refresh);
                    ready = true;
                } catch (err) {
                    if (isRefreshRejected(err)) {
                        clearTokens();
                        break;
                    }
                }
            }
            if (ready) {
                try {
                    await refreshUser();
                } catch (err) {
                    if (isRefreshRejected(err)) clearTokens();
                }
            }
            setIsInitializing(false);
        })();
    }, [refreshUser]);

    // If any API call determines the session is unrecoverable (refresh failed), drop
    // back to a logged-out state everywhere in the app.
    useEffect(() => {
        const handler = () => {
            clearTokens();
            setUser(null);
        };
        window.addEventListener("iapply:session-expired", handler);
        return () =>
            window.removeEventListener("iapply:session-expired", handler);
    }, []);

    const login = useCallback(
        async (email, password) => {
            const data = await loginRequest(email, password);
            setAccessToken(data.access);
            setRefreshToken(data.refresh);
            await refreshUser();
        },
        [refreshUser]
    );

    const loginWithGoogle = useCallback(
        async (credential) => {
            const data = await googleLoginRequest(credential);
            setAccessToken(data.access);
            setRefreshToken(data.refresh);
            await refreshUser();
        },
        [refreshUser]
    );

    const register = useCallback(async (payload) => {
        // Trigger verification email/code send. Actual account is created on verification.
        await registerRequest(payload);
    }, []);

    const value = {
        user,
        isAuthenticated: !!user,
        isInitializing,
        login,
        loginWithGoogle,
        register,
        logout,
        refreshUser,
        setUser,
    };
    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}

