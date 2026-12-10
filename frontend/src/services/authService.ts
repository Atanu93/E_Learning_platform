import { api } from "./api";

import type {
    AuthResponse,
    BasicResponse,
    LoginPayload,
    RegisterPayload,
    RegisterResponse,
} from "../types";

// Register a new user
export const registerUser = async (
    userData: RegisterPayload
): Promise<RegisterResponse> => {
    const response = await api.post<RegisterResponse>(
        "/users/register",
        userData
    );

    return response.data;
};

// Login an existing user
export const loginUser = async (
    credentials: LoginPayload
): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/users/login",
        credentials
    );

    return response.data;
};

// Get a new access token using the refresh token cookie
export const refreshAccessToken = async (): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/users/refresh"
    );

    return response.data;
};

// Logout the current user
export const logoutUser = async (): Promise<BasicResponse> => {
    const response = await api.post<BasicResponse>(
        "/users/logout"
    );

    return response.data;
};
