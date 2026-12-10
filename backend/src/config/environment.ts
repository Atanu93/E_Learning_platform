import "dotenv/config";

const requiredEnvVariables = [
    "MONGODB_URI",
    "JWT_SECRET",
    "GEMINI_API_KEY",
] as const;

for (const variable of requiredEnvVariables) {
    if (!process.env[variable]) {
        throw new Error(
            `Missing required environment variable: ${variable}`
        );
    }
}

export const env = {
    PORT: Number(process.env.PORT) || 5000,

    NODE_ENV:
        process.env.NODE_ENV || "development",

    MONGODB_URI:
        process.env.MONGODB_URI as string,

    JWT_SECRET:
        process.env.JWT_SECRET as string,

    JWT_EXPIRY:
        process.env.JWT_EXPIRY || "7d",

    REFRESH_TOKEN_DAYS:
        Number(process.env.REFRESH_TOKEN_DAYS) || 30,

    GEMINI_API_KEY:
        process.env.GEMINI_API_KEY as string,
} as const;