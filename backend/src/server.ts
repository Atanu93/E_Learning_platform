import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import { connectDatabase } from "./config/database.js";
import { env } from "./config/environment.js";

import courseRoutes from "./routes/courseRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

if (env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(
    cors({
        origin: env.CORS_ORIGINS,
        credentials: true,
    })
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "API is running",
    });
});

app.get("/api/health/ready", (_req, res) => {
    const databaseReady = mongoose.connection.readyState === 1;

    if (!databaseReady) {
        res.status(503).json({
            success: false,
            message: "Service is not ready",
            database: "disconnected",
        });
        return;
    }

    res.status(200).json({
        success: true,
        message: "Service is ready",
        database: "connected",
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

        const server = app.listen(env.PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${env.PORT}`);
        });

        let isShuttingDown = false;

        const shutdown = (signal: string): void => {
            if (isShuttingDown) return;

            isShuttingDown = true;
            console.log(`${signal} received. Shutting down server...`);

            server.close(async (error) => {
                if (error) {
                    console.error("HTTP server shutdown failed.");
                    process.exit(1);
                }

                try {
                    await mongoose.connection.close();
                    console.log("MongoDB connection closed.");
                    process.exit(0);
                } catch {
                    console.error("MongoDB shutdown failed.");
                    process.exit(1);
                }
            });
        };

        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));
    } catch {
        console.error("Failed to start the application.");
        process.exit(1);
    }
};

void startServer();

