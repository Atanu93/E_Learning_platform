import { rateLimit } from "express-rate-limit";

export const chatMessageLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        error: "Too many messages. Please try again in a minute.",
    },
});