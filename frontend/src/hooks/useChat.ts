import { useCallback, useState } from "react";
import { isAxiosError } from "axios";

import { useAuth } from "../context/AuthContext";

import { getCourseById } from "../services/courseService";

import {
    sendChatMessage as sendChatMessageApi,
    getChatHistory as getChatHistoryApi,
    clearChatHistory as clearChatHistoryApi,
} from "../services/chatService";

import type {
    SourceCourse,
    ChatHistoryItem,
} from "../types";

export type ChatRole = "user" | "assistant";

export interface ChatUIMessage {
    id: string;
    role: ChatRole;
    content: string;
    timestamp: string;
    sourceCourses?: SourceCourse[];
}

interface ChatErrorResponse {
    success?: boolean;
    error?: string;
    message?: string;
}

/**
 * Convert technical API errors into user-friendly messages.
 */
const getErrorMessage = (error: unknown): string => {
    if (isAxiosError<ChatErrorResponse>(error)) {
        const status = error.response?.status;

        // Server returned an HTTP error response.
        if (status === 429) {
            return "Too many requests. Please wait a moment before trying again.";
        }

        if (status === 401) {
            return "Your session may have expired. Please log in again.";
        }

        if (status === 403) {
            return "You don't have permission to perform this action.";
        }

        if (status === 404) {
            return "The requested chat resource could not be found.";
        }

        if (status === 408 || error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT") {
            return "The assistant is taking too long to respond. Please try again.";
        }

        if (status === 400) {
            return (
                error.response?.data?.error ||
                error.response?.data?.message ||
                "Your request could not be processed. Please check your message."
            );
        }

        if (status && status >= 500) {
            return "Something went wrong on our server. Please try again later.";
        }

        // The server could not be reached.
        if (!error.response) {
            if (error.code === "ERR_NETWORK") {
                return "Unable to connect to the server. Please check your internet connection and try again.";
            }

            return "We couldn't reach the server. Please try again.";
        }

        return "Something went wrong. Please try again.";
    }

    if (error instanceof Error) {
        return error.message;
    }

    return "Something unexpected happened. Please try again.";
};

/**
 * Convert saved chat history into frontend messages.
 *
 * Historical course references are resolved into course details
 * so that the chatbot can display clickable course links.
 */
const convertHistoryToMessages = async (
    history: ChatHistoryItem[]
): Promise<ChatUIMessage[]> => {
    const courseIds = [
        ...new Set(history.flatMap(item => item.relatedCourseIds ?? [])),
    ];

    const courseResults = await Promise.all(
        courseIds.map(async id => {
            try {
                const course = await getCourseById(id);

                return {
                    id: course._id,
                    title: course.title,
                    category: course.category,
                } satisfies SourceCourse;
            } catch {
                // Skip courses that are no longer available.
                return null;
            }
        })
    );

    const courseMap = new Map(
        courseResults
            .filter(
                (course): course is SourceCourse => course !== null
            )
            .map(course => [course.id, course])
    );

    return history.flatMap(item => {
        const sourceCourses = (item.relatedCourseIds ?? [])
            .map(id => courseMap.get(id))
            .filter(
                (course): course is SourceCourse =>
                    course !== undefined
            );

        return [
            {
                id: `${item._id}-user`,
                role: "user" as const,
                content: item.messageText,
                timestamp: item.timestamp,
            },
            {
                id: item._id,
                role: "assistant" as const,
                content: item.response,
                timestamp: item.timestamp,
                sourceCourses,
            },
        ];
    });
};

function useChat() {
    const { user } = useAuth();

    const [messages, setMessages] = useState<ChatUIMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    /**
     * Load the authenticated user's previous conversations.
     */
    const loadChatHistory = useCallback(async (): Promise<void> => {
        if (!user?.id || isHistoryLoading) {
            return;
        }

        setError(null);
        setIsHistoryLoading(true);

        try {
            // Make only one history API request.
            const result = await getChatHistoryApi(user.id);

            if (!result.success) {
                throw new Error("Unable to load chat history.");
            }

            const convertedMessages = await convertHistoryToMessages(
                result.data
            );

            setMessages(convertedMessages);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setIsHistoryLoading(false);
        }
    }, [user?.id, isHistoryLoading]);

    /**
     * Send a message and append the assistant response.
     */
    const sendMessage = useCallback(
        async (message: string): Promise<ChatUIMessage | null> => {
            const trimmedMessage = message.trim();

            if (!trimmedMessage || isLoading) {
                return null;
            }

            setError(null);

            const userMessage: ChatUIMessage = {
                id: `user-${Date.now()}`,
                role: "user",
                content: trimmedMessage,
                timestamp: new Date().toISOString(),
            };

            // Keep the user's message visible even if the API fails.
            setMessages(previousMessages => [
                ...previousMessages,
                userMessage,
            ]);

            setIsLoading(true);

            try {
                const result = await sendChatMessageApi({
                    message: trimmedMessage,
                });

                if (!result.success) {
                    throw new Error(
                        "Unable to process your message. Please try again."
                    );
                }

                const assistantMessage: ChatUIMessage = {
                    id: result.data.chatId,
                    role: "assistant",
                    content: result.data.response,
                    timestamp: result.data.timestamp,
                    sourceCourses: result.data.sourceCourses,
                };

                setMessages(previousMessages => [
                    ...previousMessages,
                    assistantMessage,
                ]);

                return assistantMessage;
            } catch (requestError) {
                setError(getErrorMessage(requestError));
                return null;
            } finally {
                setIsLoading(false);
            }
        },
        [isLoading]
    );

    /**
     * Clear the conversation from the backend and local state.
     */
    const clearChat = useCallback(async (): Promise<void> => {
        if (isLoading || isHistoryLoading) {
            return;
        }

        if (!user?.id) {
            setError("Please log in to clear your chat history.");
            return;
        }

        setError(null);
        setIsLoading(true);

        try {
            await clearChatHistoryApi(user.id);

            setMessages([]);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setIsLoading(false);
        }
    }, [user?.id, isLoading, isHistoryLoading]);

    return {
        messages,
        isLoading,
        isHistoryLoading,
        error,
        sendMessage,
        loadChatHistory,
        clearChat,
    };
}

export default useChat;
