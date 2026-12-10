import { api } from "./api";

import type {
    ChatRequest,
    ChatResponse,
    ChatHistoryResponse,
    ClearChatHistoryResponse,
} from "../types";

/**
 * Send a message to the AI course assistant.
 */
export const sendChatMessage = async (
    payload: ChatRequest
): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>(
        "/chat/message",
        payload
    );

    return response.data;
};

/**
 * Retrieve the authenticated user's chat history.
 */
export const getChatHistory = async (
    userId: string
): Promise<ChatHistoryResponse> => {
    const response = await api.get<ChatHistoryResponse>(
        `/chat/history/${encodeURIComponent(userId)}`
    );

    return response.data;
};

/**
 * Clear the authenticated user's chat history.
 */
export const clearChatHistory = async (
    userId: string
): Promise<ClearChatHistoryResponse> => {
    const response = await api.delete<ClearChatHistoryResponse>(
        `/chat/history/${encodeURIComponent(userId)}`
    );

    return response.data;
};
