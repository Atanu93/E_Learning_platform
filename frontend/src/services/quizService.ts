import { api } from "./api";

import type {
    Quiz,
    QuizResponse,
    QuizSubmissionPayload,
    QuizSubmissionResponse,
    QuizHistoryResponse,
} from "../types";

/**
 * Fetch a quiz associated with a course.
 *
 * GET /api/quizzes/course/:courseId
 */
export const getQuizByCourseId = async (
    courseId: string
): Promise<Quiz> => {
    const response = await api.get<QuizResponse>(
        `/quizzes/course/${encodeURIComponent(courseId)}`
    );

    return response.data.quiz;
};

/**
 * Fetch a quiz using its ID.
 *
 * GET /api/quizzes/:quizId
 */
export const getQuizById = async (
    quizId: string
): Promise<Quiz> => {
    const response = await api.get<QuizResponse>(
        `/quizzes/${encodeURIComponent(quizId)}`
    );

    return response.data.quiz;
};

/**
 * Submit answers for a quiz.
 *
 * POST /api/quizzes/:quizId/submit
 */
export const submitQuiz = async (
    quizId: string,
    payload: QuizSubmissionPayload
): Promise<QuizSubmissionResponse> => {
    const response = await api.post<QuizSubmissionResponse>(
        `/quizzes/${encodeURIComponent(quizId)}/submit`,
        payload
    );

    return response.data;
};

/**
 * Fetch the authenticated user's attempt history for a quiz.
 *
 * GET /api/quizzes/:quizId/history
 */
export const getQuizHistory = async (
    quizId: string
): Promise<QuizHistoryResponse> => {
    const response = await api.get<QuizHistoryResponse>(
        `/quizzes/${encodeURIComponent(quizId)}/history`
    );

    return response.data;
};

