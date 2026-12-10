import type { IQuiz } from "../models/Quiz.js";

export interface QuizAnswer {
    questionId: string;
    answer: string;
}

export interface QuizQuestionResult {
    questionId: string;
    answer: string;
    correctAnswer: string;
    isCorrect: boolean;
    pointsEarned: number;
    pointsPossible: number;
    explanation: string;
}

export interface QuizScoreResult {
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    passingScore: number;
    results: QuizQuestionResult[];
}

const normalizeAnswer = (
    answer: string
): string => {
    return answer.trim().toLowerCase();
};

export const calculateQuizScore = (
    quiz: IQuiz,
    answers: QuizAnswer[]
): QuizScoreResult => {
    const answerMap = new Map(
        answers.map((answer) => [
            answer.questionId,
            answer.answer,
        ])
    );

    let totalEarnedPoints = 0;

    const results: QuizQuestionResult[] =
        quiz.questions.map((question) => {
            const userAnswer =
                answerMap.get(question.id) ?? "";

            const isCorrect =
                normalizeAnswer(userAnswer) ===
                normalizeAnswer(question.correctAnswer);

            const pointsEarned = isCorrect
                ? question.points
                : 0;

            if (isCorrect) {
                totalEarnedPoints +=
                    question.points;
            }

            return {
                questionId: question.id,
                answer: userAnswer,
                correctAnswer:
                    question.correctAnswer,
                isCorrect,
                pointsEarned,
                pointsPossible:
                    question.points,
                explanation:
                    question.explanation,
            };
        });

    const percentage =
        quiz.totalPoints > 0
            ? (totalEarnedPoints /
                quiz.totalPoints) *
            100
            : 0;

    const passed =
        percentage >= quiz.passingScore;

    return {
        score: totalEarnedPoints,
        totalPoints: quiz.totalPoints,
        percentage,
        passed,
        passingScore:
            quiz.passingScore,
        results,
    };
};