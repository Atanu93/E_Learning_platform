import { Schema, model } from "mongoose";

/**
 * A single lesson inside a course module.
 */
export interface ILesson {
    id: string;
    title: string;
    content: string;
    duration: number;
}

/**
 * A module contains multiple lessons.
 */
export interface ICourseModule {
    id: string;
    title: string;
    description: string;
    lessons: ILesson[];
}

/**
 * Course document structure.
 */
export interface ICourse {
    _id: string;
    title: string;
    description: string;
    category: string;
    instructor: string;
    duration: number;
    level: "beginner" | "intermediate" | "advanced";
    price: number;
    students: number;
    rating: number;
    image: string;
    modules: ICourseModule[];
    tags: string[];
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Lesson schema
 */
const lessonSchema = new Schema<ILesson>(
    {
        id: {
            type: String,
            required: true,
            trim: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        content: {
            type: String,
            required: true,
        },

        duration: {
            type: Number,
            required: true,
            min: 1,
        },
    },
    {
        _id: false,
    }
);

/**
 * Course module schema
 */
const moduleSchema = new Schema<ICourseModule>(
    {
        id: {
            type: String,
            required: true,
            trim: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        lessons: {
            type: [lessonSchema],
            default: [],
        },
    },
    {
        _id: false,
    }
);

/**
 * Main Course schema
 */
const courseSchema = new Schema<ICourse>(
    {
        _id: {
            type: String,
            required: true,
        },

        title: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 200,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        category: {
            type: String,
            required: true,
            trim: true,
        },

        instructor: {
            type: String,
            required: true,
            trim: true,
        },

        duration: {
            type: Number,
            required: true,
            min: 1,
        },

        level: {
            type: String,
            required: true,
            enum: ["beginner", "intermediate", "advanced"],
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        students: {
            type: Number,
            required: true,
            min: 0,
            default: 0,
        },

        rating: {
            type: Number,
            required: true,
            min: 0,
            max: 5,
            default: 0,
        },

        image: {
            type: String,
            required: true,
            trim: true,
        },

        modules: {
            type: [moduleSchema],
            default: [],
        },

        tags: {
            type: [String],
            default: [],
        },
    },
    {
        timestamps: true,
    }
);

/**
 * Search index
 *
 * Used later by the course search API.
 */
courseSchema.index({
    title: "text",
    description: "text",
    instructor: "text",
    tags: "text",
});

/**
 * Useful filtering indexes.
 */
courseSchema.index({
    category: 1,
    level: 1,
});

courseSchema.index({
    rating: -1,
});

courseSchema.index({
    price: 1,
});

/**
 * Export the Course model.
 */
export const Course = model<ICourse>("Course", courseSchema);