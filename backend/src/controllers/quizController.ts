import type { Request, Response } from "express";

import { Quiz } from "../models/Quiz.js";
import { User } from "../models/User.js";

import type { AuthenticatedRequest } from "../types/index.js";

import {
    calculateQuizScore,
    type QuizAnswer,
} from "../services/quizService.js";

export const getQuizByCourseId = async (
    req: Request,
    res: Response
): Promise<void> => {
    const { courseId } = req.params;

    if (!courseId) {
        res.status(400).json({
            success: false,
            message: "Course ID is required",
        });
        return;
    }

    const quiz = await Quiz.findOne({ courseId }).lean();

    if (!quiz) {
        res.status(404).json({
            success: false,
            message: "Quiz not found for this course",
        });
        return;
    }

    // Never expose correct answers before submission.
    const safeQuestions = quiz.questions.map(
        ({
            correctAnswer: _correctAnswer,
            explanation: _explanation,
            ...question
        }) => question
    );

    res.status(200).json({
        success: true,
        quiz: {
            _id: quiz._id,
            courseId: quiz.courseId,
            title: quiz.title,
            description: quiz.description,
            passingScore: quiz.passingScore,
            totalPoints: quiz.totalPoints,
            createdAt: quiz.createdAt,
            questions: safeQuestions,
        },
    });
};

export const getQuizById = async (
    req: Request,
    res: Response
): Promise<void> => {
    const { quizId } = req.params;

    if (!quizId) {
        res.status(400).json({
            success: false,
            message: "Quiz ID is required",
        });
        return;
    }

    const quiz = await Quiz.findById(quizId).lean();

    if (!quiz) {
        res.status(404).json({
            success: false,
            message: "Quiz not found",
        });
        return;
    }

    // Never expose answers before quiz submission.
    const safeQuestions = quiz.questions.map(
        ({
            correctAnswer: _correctAnswer,
            explanation: _explanation,
            ...question
        }) => question
    );

    res.status(200).json({
        success: true,
        quiz: {
            _id: quiz._id,
            courseId: quiz.courseId,
            title: quiz.title,
            description: quiz.description,
            passingScore: quiz.passingScore,
            totalPoints: quiz.totalPoints,
            createdAt: quiz.createdAt,
            questions: safeQuestions,
        },
    });
};

export const submitQuiz = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const { quizId } = req.params;

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!quizId) {
        res.status(400).json({
            success: false,
            message: "Quiz ID is required",
        });
        return;
    }

    const { answers } = req.body;

    if (!Array.isArray(answers)) {
        res.status(400).json({
            success: false,
            message: "Answers must be an array",
        });
        return;
    }

    const validAnswers: QuizAnswer[] = [];

    for (const answer of answers) {
        if (
            typeof answer !== "object" ||
            answer === null ||
            typeof answer.questionId !== "string" ||
            typeof answer.answer !== "string"
        ) {
            res.status(400).json({
                success: false,
                message:
                    "Each answer must contain questionId and answer as strings",
            });
            return;
        }

        validAnswers.push({
            questionId: answer.questionId.trim(),
            answer: answer.answer,
        });
    }

    const quiz = await Quiz.findById(quizId).lean();

    if (!quiz) {
        res.status(404).json({
            success: false,
            message: "Quiz not found",
        });
        return;
    }

    const user = await User.findById(req.user.id);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    const scoreResult = calculateQuizScore(
        quiz,
        validAnswers
    );

    // Older user documents may not contain these arrays.
    user.quizScores = user.quizScores ?? [];
    user.quizAttempts = user.quizAttempts ?? [];

    const existingScore = user.quizScores.find(
        (quizScore) => quizScore.quizId === quiz._id
    );

    // Determine the next attempt number.
    const previousAttempts = user.quizAttempts.filter(
        (attempt) => attempt.quizId === quiz._id
    ).length;

    const attempts =
        Math.max(
            existingScore?.attempts ?? 0,
            previousAttempts
        ) + 1;

    const completedAt = new Date();

    // Save every individual attempt.
    user.quizAttempts.push({
        quizId: quiz._id,
        courseId: quiz.courseId,
        attemptNumber: attempts,
        score: scoreResult.score,
        totalPoints: scoreResult.totalPoints,
        percentage: scoreResult.percentage,
        passed: scoreResult.passed,
        passingScore: quiz.passingScore,
        completedAt,
    });

    if (existingScore) {
        // Update the latest result while preserving
        // the total number of attempts.
        existingScore.score = scoreResult.score;
        existingScore.totalPoints = scoreResult.totalPoints;
        existingScore.percentage = scoreResult.percentage;
        existingScore.completedAt = completedAt;
        existingScore.attempts = attempts;
    } else {
        // First attempt.
        user.quizScores.push({
            quizId: quiz._id,
            courseId: quiz.courseId,
            score: scoreResult.score,
            totalPoints: scoreResult.totalPoints,
            percentage: scoreResult.percentage,
            completedAt,
            attempts,
        });
    }

    await user.save();

    res.status(200).json({
        success: true,
        message: "Quiz submitted successfully",
        quizId: quiz._id,
        result: {
            ...scoreResult,
            attempts,
        },
    });
};

export const getQuizHistory = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const { quizId } = req.params;

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!quizId) {
        res.status(400).json({
            success: false,
            message: "Quiz ID is required",
        });
        return;
    }

    const quiz = await Quiz.findById(quizId).lean();

    if (!quiz) {
        res.status(404).json({
            success: false,
            message: "Quiz not found",
        });
        return;
    }

    const user = await User.findById(req.user.id).lean();

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    // Older user documents may not contain quizAttempts.
    const attempts = (user.quizAttempts ?? [])
        .filter((attempt) => attempt.quizId === quizId)
        .sort(
            (a, b) => b.attemptNumber - a.attemptNumber
        );

    res.status(200).json({
        success: true,
        quizId,
        totalAttempts: attempts.length,
        attempts,
    });
};


