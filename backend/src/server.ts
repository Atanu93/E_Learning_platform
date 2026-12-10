import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDatabase } from "./config/database.js";

import courseRoutes from "./routes/courseRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";
import { env } from "./config/environment.js";

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
];

// CORS must run before the API routes.
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);

app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "API is running",
    });
});

app.use("/api/courses", courseRoutes);
app.use("/api/users", userRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/chat", chatbotRoutes);

app.use(errorHandler);

const startServer = async (): Promise<void> => {
    try {
        await connectDatabase();

        app.listen(env.PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${env.PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();

