import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { Document } from "@langchain/core/documents";
import { embeddings } from "../config/embeddings.js";
import { Course } from "../models/Course.js";

export const vectorStore = new MemoryVectorStore(embeddings);

export const addDocuments = async (
    documents: Document[]
): Promise<void> => {
    if (documents.length === 0) {
        return;
    }

    await vectorStore.addDocuments(documents);
};

export const searchDocuments = async (
    query: string,
    k: number = 3
) => {
    return vectorStore.similaritySearchWithScore(query, k);
};

export const loadCourseDocuments = async (): Promise<Document[]> => {
    const courses = await Course.find().lean();

    return courses.map((course) => {
        const moduleContent = (course.modules ?? [])
            .map((module) => {
                const lessons = (module.lessons ?? [])
                    .map((lesson) => `- ${lesson.title}: ${lesson.content}`)
                    .join("\n");

                return [
                    `Module: ${module.title}`,
                    module.description,
                    lessons,
                ]
                    .filter(Boolean)
                    .join("\n");
            })
            .join("\n\n");

        const pageContent = [
            `Course: ${course.title}`,
            `Category: ${course.category}`,
            `Level: ${course.level}`,
            `Instructor: ${course.instructor}`,
            `Duration: ${course.duration} hours`,
            `Price: ${course.price}`,
            `Rating: ${course.rating}/5`,
            `Description: ${course.description}`,
            `Modules and lessons:\n${moduleContent || "No module details available."}`,
            `Tags: ${(course.tags ?? []).join(", ")}`,
        ].join("\n\n");

        return new Document({
            pageContent,
            metadata: {
                courseId: course._id.toString(),
                title: course.title,
                category: course.category,
                level: course.level,
                instructor: course.instructor,
                price: course.price,
                rating: course.rating,
                source: "course",
            },
        });
    });
};

let courseIndexInitialized = false;
let indexedCourseCount = 0;

export const initializeCourseIndex = async (): Promise<number> => {
    if (courseIndexInitialized) {
        return indexedCourseCount;
    }

    console.log("Indexing course documents...");

    const documents = await loadCourseDocuments();

    if (documents.length === 0) {
        throw new Error("No courses found in MongoDB to index.");
    }

    // Generate embeddings and add the documents to the vector store.
    await addDocuments(documents);

    indexedCourseCount = documents.length;
    courseIndexInitialized = true;

    console.log(
        `Course index initialized with ${indexedCourseCount} documents.`
    );

    return indexedCourseCount;
};

export interface RelevantCourse {
    courseId: string;
    title: string;
    category: string;
    level: string;
    instructor: string;
    content: string;
    relevanceScore: number;
}

export const retrieveRelevantCourses = async (
    query: string,
    k: number = 3
): Promise<RelevantCourse[]> => {
    const searchQuery = query.trim();

    if (!searchQuery) {
        throw new Error("Search query cannot be empty.");
    }

    if (!Number.isInteger(k) || k < 1) {
        throw new Error("Number of results must be a positive integer.");
    }

    if (!courseIndexInitialized) {
        throw new Error(
            "Course index is not initialized. Call initializeCourseIndex() first."
        );
    }

    const results = await searchDocuments(searchQuery, k);

    return results.map(([document, score]) => ({
        courseId: String(document.metadata.courseId ?? ""),
        title: String(document.metadata.title ?? "Untitled course"),
        category: String(document.metadata.category ?? ""),
        level: String(document.metadata.level ?? ""),
        instructor: String(document.metadata.instructor ?? ""),
        content: document.pageContent,
        relevanceScore: score,
    }));
};