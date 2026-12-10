import { randomUUID } from "node:crypto";
import type { Response } from "express";

import type { AuthenticatedRequest } from "../types/index.js";
import { ChatMessage } from "../models/ChatMessage.js";
import { processQuery } from "../services/ragService.js";

const MAX_MESSAGE_LENGTH = 1000;
const HISTORY_LIMIT = 50;

export const sendMessage = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    // Get the authenticated user's ID from the JWT middleware.
    const userId = req.user?.id;
    const message: unknown = req.body?.message;

    if (!userId) {
        res.status(401).json({
            success: false,
            error: "Authentication required.",
        });
        return;
    }

    if (typeof message !== "string" || !message.trim()) {
        res.status(400).json({
            success: false,
            error: "Message cannot be empty.",
        });
        return;
    }

    const trimmedMessage = message.trim();

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({
            success: false,
            error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`,
        });
        return;
    }

    try {
        // Retrieve relevant courses and generate an answer with Gemini.
        const result = await processQuery(trimmedMessage);

        // Save the conversation in MongoDB.
        // The current ChatMessage schema requires an explicit string _id.
        const chatMessage = await ChatMessage.create({
            _id: `chat_${randomUUID()}`,
            userId,
            messageText: trimmedMessage,
            response: result.answer,
            relatedCourseIds: result.sourceCourses.map(
                (course) => course.id
            ),
            timestamp: result.timestamp,
        });

        res.status(200).json({
            success: true,
            data: {
                chatId: chatMessage._id,
                message: result.query,
                response: result.answer,
                sourceCourses: result.sourceCourses,
                timestamp: result.timestamp,
            },
        });
    } catch (error) {
        console.error("Chatbot request failed:", error);

        res.status(500).json({
            success: false,
            error: "Unable to process your message right now.",
        });
    }
};

export const getChatHistory = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const authenticatedUserId = req.user?.id;
    const { userId } = req.params;

    if (!authenticatedUserId) {
        res.status(401).json({
            success: false,
            error: "Authentication required.",
        });
        return;
    }

    // Users can only view their own history.
    if (userId !== authenticatedUserId) {
        res.status(403).json({
            success: false,
            error: "You can only access your own chat history.",
        });
        return;
    }

    try {
        const history = await ChatMessage.find({
            userId: authenticatedUserId,
        })
            .sort({ timestamp: -1 })
            .limit(HISTORY_LIMIT)
            .select("messageText response relatedCourseIds timestamp")
            .lean();

        res.status(200).json({
            success: true,
            data: history.reverse(),
        });
    } catch (error) {
        console.error("Failed to retrieve chat history:", error);

        res.status(500).json({
            success: false,
            error: "Unable to retrieve chat history.",
        });
    }
};

export const clearChatHistory = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const authenticatedUserId = req.user?.id;
    const { userId } = req.params;

    if (!authenticatedUserId) {
        res.status(401).json({
            success: false,
            error: "Authentication required.",
        });
        return;
    }

    // Users can only delete their own history.
    if (userId !== authenticatedUserId) {
        res.status(403).json({
            success: false,
            error: "You can only clear your own chat history.",
        });
        return;
    }

    try {
        const result = await ChatMessage.deleteMany({
            userId: authenticatedUserId,
        });

        res.status(200).json({
            success: true,
            message: "Chat history cleared successfully.",
            deletedCount: result.deletedCount,
        });
    } catch (error) {
        console.error("Failed to clear chat history:", error);

        res.status(500).json({
            success: false,
            error: "Unable to clear chat history.",
        });
    }
};

