import mongoose from "mongoose";
import { env } from "./environment.js";

const MAX_RETRIES = 5;
const RETRY_DELAY = 3000;

const sleep = (ms: number): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, ms));

export const connectDatabase = async (): Promise<void> => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            await mongoose.connect(env.MONGODB_URI);

            console.log("MongoDB connected successfully");
            return;
        } catch (error) {
            console.error(
                `MongoDB connection attempt ${attempt}/${MAX_RETRIES} failed.`
            );

            if (attempt === MAX_RETRIES) {
                console.error("MongoDB connection failed:", error);
                throw error;
            }

            console.log(`Retrying MongoDB connection in ${RETRY_DELAY / 1000}s...`);

            await sleep(RETRY_DELAY);
        }
    }
};