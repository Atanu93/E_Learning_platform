import { Schema, model } from "mongoose";

/**
 * Supported user roles.
 */
export type UserRole = "student" | "instructor" | "admin";

/**
 * A user's latest result for a completed quiz.
 * Kept for backward compatibility and dashboard summaries.
 */
export interface IQuizScore {
    quizId: string;
    courseId: string;
    score: number;
    totalPoints: number;
    percentage: number;
    completedAt: Date;
    attempts: number;
}

/**
 * A single quiz submission attempt.
 */
export interface IQuizAttempt {
    quizId: string;
    courseId: string;
    attemptNumber: number;
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
    completedAt: Date;
}

/**
 * A user's learning progress in a course.
 */
export interface ICourseProgress {
    courseId: string;
    completedLessons: string[];
    lastAccessedLessonId?: string;
    updatedAt: Date;
}

/**
 * User document structure.
 */
export interface IUser {
    _id: string;
    name: string;
    email: string;
    password: string;
    enrolledCourses: string[];
    quizScores: IQuizScore[];
    quizAttempts: IQuizAttempt[];
    courseProgress: ICourseProgress[];
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Quiz score schema.
 */
const quizScoreSchema = new Schema<IQuizScore>(
    {
        quizId: {
            type: String,
            required: true,
            trim: true,
        },

        courseId: {
            type: String,
            required: true,
            trim: true,
        },

        score: {
            type: Number,
            required: true,
            min: 0,
        },

        totalPoints: {
            type: Number,
            required: true,
            min: 0,
        },

        percentage: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },

        completedAt: {
            type: Date,
            required: true,
        },

        attempts: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        _id: false,
    }
);

/**
 * Individual quiz attempt schema.
 */
const quizAttemptSchema = new Schema<IQuizAttempt>(
    {
        quizId: {
            type: String,
            required: true,
            trim: true,
        },

        courseId: {
            type: String,
            required: true,
            trim: true,
        },

        attemptNumber: {
            type: Number,
            required: true,
            min: 1,
        },

        score: {
            type: Number,
            required: true,
            min: 0,
        },

        totalPoints: {
            type: Number,
            required: true,
            min: 0,
        },

        percentage: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },

        passed: {
            type: Boolean,
            required: true,
        },

        passingScore: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },

        completedAt: {
            type: Date,
            required: true,
            default: Date.now,
        },
    },
    {
        _id: false,
    }
);

/**
 * Course progress schema.
 */
const courseProgressSchema = new Schema<ICourseProgress>(
    {
        courseId: {
            type: String,
            required: true,
            trim: true,
        },

        completedLessons: {
            type: [String],
            default: [],
        },

        lastAccessedLessonId: {
            type: String,
            trim: true,
        },

        updatedAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        _id: false,
    }
);

/**
 * Main User schema.
 */
const userSchema = new Schema<IUser>(
    {
        _id: {
            type: String,
            required: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        enrolledCourses: {
            type: [String],
            default: [],
        },

        quizScores: {
            type: [quizScoreSchema],
            default: [],
        },

        quizAttempts: {
            type: [quizAttemptSchema],
            default: [],
        },

        courseProgress: {
            type: [courseProgressSchema],
            default: [],
        },

        role: {
            type: String,
            required: true,
            enum: ["student", "instructor", "admin"],
            default: "student",
        },
    },
    {
        timestamps: true,
    }
);

/**
 * Export User model.
 */
export const User = model<IUser>("User", userSchema);
