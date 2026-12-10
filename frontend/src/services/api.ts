import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";

import { getAccessToken, setAccessToken } from "./authToken";

const baseURL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 90000,
});

// Separate Axios instance for refreshing tokens.
// This prevents the refresh request from triggering its own interceptor.
const refreshClient = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
    timeout: 15000,
});

let isRefreshing = false;

let failedQueue: Array<{
    resolve: (token: string) => void;
    reject: (error: unknown) => void;
}> = [];

const processQueue = (
    error: unknown,
    token: string | null = null
) => {
    failedQueue.forEach((request) => {
        if (error || !token) {
            request.reject(error);
        } else {
            request.resolve(token);
        }
    });

    failedQueue = [];
};

// Attach access token to outgoing requests
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = getAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    }
);

// Handle expired access tokens
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (
            !originalRequest ||
            error.response?.status !== 401 ||
            originalRequest._retry ||
            originalRequest.url?.includes("/users/refresh") ||
            originalRequest.url?.includes("/users/login") ||
            originalRequest.url?.includes("/users/register") ||
            originalRequest.url?.includes("/users/logout")
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        // Wait for an ongoing refresh request
        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((token) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                return api(originalRequest);
            });
        }

        isRefreshing = true;

        try {
            const response = await refreshClient.post("/users/refresh");

            const newToken = response.data.accessToken;

            if (!newToken) {
                throw new Error("Refresh response did not contain an access token");
            }

            setAccessToken(newToken);

            api.defaults.headers.common.Authorization = `Bearer ${newToken}`;

            // Keep AuthContext in sync with the refreshed token.
            window.dispatchEvent(
                new CustomEvent("auth:token-refreshed", {
                    detail: { accessToken: newToken },
                })
            );

            processQueue(null, newToken);

            originalRequest.headers.Authorization =
                `Bearer ${newToken}`;

            return api(originalRequest);
        } catch (refreshError) {
            setAccessToken(null);

            delete api.defaults.headers.common.Authorization;

            processQueue(refreshError, null);

            window.dispatchEvent(
                new Event("auth:session-expired")
            );

            return Promise.reject(refreshError);
        } finally {
            isRefreshing = false;
        }
    }
);
