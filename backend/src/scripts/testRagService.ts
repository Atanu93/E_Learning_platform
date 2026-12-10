import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import { processQuery } from "../services/ragService.js";

const main = async () => {
    try {
        await connectDatabase();

        const result = await processQuery(
            "What topics does the Node.js and Express backend course cover?"
        );

        console.log("\nQuestion:");
        console.log(result.query);

        console.log("\nGemini's answer:");
        console.log(result.answer);

        console.log("\nSource courses:");

        for (const course of result.sourceCourses) {
            console.log({
                title: course.title,
                category: course.category,
                relevanceScore: course.relevanceScore,
            });
        }
    } catch (error) {
        console.error("RAG service test failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

await main();