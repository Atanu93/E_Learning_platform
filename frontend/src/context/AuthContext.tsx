import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";

import type { ReactNode } from "react";

import { api } from "../services/api";
import { setAccessToken } from "../services/authToken";

import {
    loginUser as loginApi,
    logoutUser as logoutApi,
    refreshAccessToken,
    registerUser as registerApi,
} from "../services/authService";

import type {
    AuthUser,
    LoginPayload,
    RegisterPayload,
} from "../types";

import AuthLoadingScreen from "../components/common/AuthLoadingScreen";

interface AuthContextType {
    user: AuthUser | null;
    accessToken: string | null;
    loading: boolean;
    isAuthenticated: boolean;

    login: (credentials: LoginPayload) => Promise<void>;
    register: (userData: RegisterPayload) => Promise<void>;
    logout: () => Promise<void>;

    updateUser: (userData: AuthUser) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<AuthUser | null>(null);

    const [accessToken, setAccessTokenState] =
        useState<string | null>(null);

    const [loading, setLoading] = useState(true);

    const restoreStarted = useRef(false);

    // Save authenticated session.
    const saveSession = useCallback(
        (token: string, userData: AuthUser) => {
            setAccessToken(token);
            setAccessTokenState(token);
            setUser(userData);

            api.defaults.headers.common.Authorization =
                `Bearer ${token}`;
        },
        []
    );

    // Clear authenticated session.
    const clearSession = useCallback(() => {
        setAccessToken(null);
        setAccessTokenState(null);
        setUser(null);

        delete api.defaults.headers.common.Authorization;
    }, []);

    // Update logged-in user's information.
    const updateUser = useCallback((userData: AuthUser) => {
        setUser(userData);
    }, []);

    // Restore session when application loads.
    useEffect(() => {
        if (restoreStarted.current) return;

        restoreStarted.current = true;

        const restoreSession = async () => {
            try {
                const response = await refreshAccessToken();

                if (
                    response.success &&
                    response.accessToken &&
                    response.user
                ) {
                    saveSession(
                        response.accessToken,
                        response.user
                    );
                } else {
                    clearSession();
                }
            } catch {
                clearSession();
            } finally {
                setLoading(false);
            }
        };

        void restoreSession();
    }, [saveSession, clearSession]);

    // Listen for expired sessions.
    useEffect(() => {
        const handleSessionExpired = () => {
            clearSession();
        };

        window.addEventListener(
            "auth:session-expired",
            handleSessionExpired
        );

        return () => {
            window.removeEventListener(
                "auth:session-expired",
                handleSessionExpired
            );
        };
    }, [clearSession]);

    // Synchronize refreshed access token.
    useEffect(() => {
        const handleTokenRefreshed = (event: Event) => {
            const customEvent = event as CustomEvent<{
                accessToken: string;
            }>;

            const newToken = customEvent.detail?.accessToken;

            if (newToken) {
                setAccessTokenState(newToken);
            }
        };

        window.addEventListener(
            "auth:token-refreshed",
            handleTokenRefreshed
        );

        return () => {
            window.removeEventListener(
                "auth:token-refreshed",
                handleTokenRefreshed
            );
        };
    }, []);

    // Login.
    const login = async (credentials: LoginPayload) => {
        const response = await loginApi(credentials);

        if (
            !response.success ||
            !response.accessToken ||
            !response.user
        ) {
            throw new Error(response.message || "Login failed");
        }

        saveSession(
            response.accessToken,
            response.user
        );
    };

    // Register.
    const register = async (userData: RegisterPayload) => {
        await registerApi(userData);
    };

    // Logout.
    const logout = async () => {
        try {
            await logoutApi();
        } finally {
            clearSession();
        }
    };

    const value: AuthContextType = {
        user,
        accessToken,
        loading,

        isAuthenticated: Boolean(user && accessToken),

        login,
        register,
        logout,

        updateUser,
    };

    return (
        <AuthContext.Provider value={value}>
            {loading ? (
                <AuthLoadingScreen />
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
}

// Custom hook to access authentication context.
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside an AuthProvider"
        );
    }

    return context;
}


