import { Router } from "express";

import {
    sendMessage,
    getChatHistory,
    clearChatHistory,
} from "../controllers/chatbotController.js";

import { authenticate } from "../middleware/auth.js";
import { chatMessageLimiter } from "../middleware/chatRateLimiter.js";

const router = Router();

// RAG chatbot
router.post(
    "/message",
    chatMessageLimiter,
    authenticate,
    sendMessage
);

// Retrieve a user's chat history
router.get(
    "/history/:userId",
    authenticate,
    getChatHistory
);

// Clear a user's chat history
router.delete(
    "/history/:userId",
    authenticate,
    clearChatHistory
);

export default router;