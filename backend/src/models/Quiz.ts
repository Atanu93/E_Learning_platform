import { Schema, model } from "mongoose";

/**
 * Supported quiz question types.
 */
export type QuizQuestionType =
    | "multiple-choice"
    | "true-false"
    | "short-answer";

/**
 * A single question inside a quiz.
 */
export interface IQuizQuestion {
    id: string;
    questionText: string;
    questionType: QuizQuestionType;
    options: string[];
    correctAnswer: string;
    explanation: string;
    points: number;
}

/**
 * Quiz document structure.
 */
export interface IQuiz {
    _id: string;
    courseId: string;
    title: string;
    description: string;
    questions: IQuizQuestion[];
    passingScore: number;
    totalPoints: number;
    createdAt: Date;
}

/**
 * Quiz question schema.
 */
const quizQuestionSchema = new Schema<IQuizQuestion>(
    {
        id: {
            type: String,
            required: true,
            trim: true,
        },

        questionText: {
            type: String,
            required: true,
            trim: true,
        },

        questionType: {
            type: String,
            required: true,
            enum: ["multiple-choice", "true-false", "short-answer"],
        },

        options: {
            type: [String],
            default: [],
        },

        correctAnswer: {
            type: String,
            required: true,
            trim: true,
        },

        explanation: {
            type: String,
            required: true,
            trim: true,
        },

        points: {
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
 * Main Quiz schema.
 */
const quizSchema = new Schema<IQuiz>({
    _id: {
        type: String,
        required: true,
    },

    courseId: {
        type: String,
        required: true,
        trim: true,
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

    questions: {
        type: [quizQuestionSchema],
        default: [],
    },

    passingScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
    },

    totalPoints: {
        type: Number,
        required: true,
        min: 0,
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

/**
 * Quickly find quizzes belonging to a course.
 */
quizSchema.index({
    courseId: 1,
});

/**
 * Export Quiz model.
 */
export const Quiz = model<IQuiz>("Quiz", quizSchema);