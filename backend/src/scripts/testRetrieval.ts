import mongoose from "mongoose";
import { connectDatabase } from "../config/database.js";
import {
    initializeCourseIndex,
    retrieveRelevantCourses,
} from "../services/vectorStore.js";

const main = async () => {
    try {
        await connectDatabase();

        await initializeCourseIndex();

        const courses = await retrieveRelevantCourses(
            "How can I build REST APIs using Node.js and Express?",
            3
        );

        console.log("\nRetrieved courses:", courses.length);

        for (const course of courses) {
            console.log("\nTitle:", course.title);
            console.log("Course ID:", course.courseId);
            console.log("Category:", course.category);
            console.log("Level:", course.level);
            console.log("Relevance score:", course.relevanceScore.toFixed(4));
            console.log("Content:", course.content.slice(0, 200));
            console.log("--------------------------------");
        }
    } catch (error) {
        console.error("Retrieval test failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

await main();