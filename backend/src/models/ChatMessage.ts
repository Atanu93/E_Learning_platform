import { Schema, model } from "mongoose";

/**
 * Chat message document structure.
 */
export interface IChatMessage {
    _id: string;
    userId: string;
    messageText: string;
    response: string;
    relatedCourseIds: string[];
    timestamp: Date;
}

/**
 * Chat message schema.
 */
const chatMessageSchema = new Schema<IChatMessage>({
    _id: {
        type: String,
        required: true,
    },

    userId: {
        type: String,
        required: true,
        trim: true,
    },

    messageText: {
        type: String,
        required: true,
        trim: true,
    },

    response: {
        type: String,
        required: true,
        trim: true,
    },

    relatedCourseIds: {
        type: [String],
        default: [],
    },

    timestamp: {
        type: Date,
        required: true,
        default: Date.now,
    },
});

/**
 * Useful for retrieving a user's chat history.
 */
chatMessageSchema.index({
    userId: 1,
    timestamp: -1,
});

/**
 * Export ChatMessage model.
 */
export const ChatMessage = model<IChatMessage>(
    "ChatMessage",
    chatMessageSchema
);