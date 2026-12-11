import "dotenv/config";

const isProduction = process.env.NODE_ENV === "production";

const requiredEnvVariables = [
    "MONGODB_URI",
    "JWT_SECRET",
    "GEMINI_API_KEY",
] as const;

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]?.trim()) {
        throw new Error(
            `Missing required environment variable: ${variable}`
        );
    }
}

const nodeEnv = process.env.NODE_ENV || "development";

if (!["development", "production", "test"].includes(nodeEnv)) {
    throw new Error(
        "NODE_ENV must be development, production, or test."
    );
}

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port between 1 and 65535.");
}

const jwtSecret = process.env.JWT_SECRET as string;

if (Buffer.byteLength(jwtSecret, "utf8") < 32) {
    throw new Error(
        "JWT_SECRET must contain at least 32 bytes. Generate a strong random secret."
    );
}

const refreshTokenDays = Number(
    process.env.REFRESH_TOKEN_DAYS || 30
);

if (
    !Number.isInteger(refreshTokenDays) ||
    refreshTokenDays < 1 ||
    refreshTokenDays > 90
) {
    throw new Error(
        "REFRESH_TOKEN_DAYS must be an integer between 1 and 90."
    );
}

const corsOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : isProduction
        ? []
        : ["http://localhost:5173", "http://127.0.0.1:5173"];

if (isProduction && corsOrigins.length === 0) {
    throw new Error(
        "CORS_ORIGINS must be configured in production."
    );
}

for (const origin of corsOrigins) {
    try {
        const parsedOrigin = new URL(origin);

        if (
            !["http:", "https:"].includes(parsedOrigin.protocol) ||
            parsedOrigin.origin !== origin
        ) {
            throw new Error();
        }
    } catch {
        throw new Error(
            `Invalid CORS origin: ${origin}. Provide an origin without a path or trailing slash.`
        );
    }
}

export const env = {
    PORT: port,

    NODE_ENV: nodeEnv,

    MONGODB_URI: process.env.MONGODB_URI as string,

    JWT_SECRET: jwtSecret,

    JWT_EXPIRY: process.env.JWT_EXPIRY || "15m",

    REFRESH_TOKEN_DAYS: refreshTokenDays,

    GEMINI_API_KEY: process.env.GEMINI_API_KEY as string,

    CORS_ORIGINS: corsOrigins,
} as const;
