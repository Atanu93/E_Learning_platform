import { useEffect, useState } from "react";
import { isAxiosError } from "axios";

import {
    getQuizByCourseId,
    getQuizHistory,
    submitQuiz,
} from "../../../services/quizService";

import type {
    Quiz,
    QuizAttempt,
    QuizQuestion,
    QuizScoreResult,
} from "../../../types";

interface QuizSectionProps {
    courseId: string;
}

function QuizSection({ courseId }: QuizSectionProps) {
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const [result, setResult] = useState<QuizScoreResult | null>(null);

    // Quiz history state.
    const [quizHistory, setQuizHistory] = useState<QuizAttempt[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");
    const [historyRefreshCount, setHistoryRefreshCount] = useState(0);

    // Fetch the quiz associated with this course.
    useEffect(() => {
        let cancelled = false;

        const loadQuiz = async () => {
            try {
                setLoading(true);
                setError("");

                const quizData = await getQuizByCourseId(courseId);

                if (cancelled) return;

                setQuiz(quizData);
                setAnswers({});
                setResult(null);
                setSubmitError("");
                setCurrentQuestionIndex(0);
                setQuizHistory([]);
                setHistoryError("");
            } catch (err: unknown) {
                console.error("Failed to load course quiz:", err);

                if (!cancelled) {
                    setQuiz(null);

                    setError(
                        isAxiosError(err) && err.response?.status === 404
                            ? "NO_QUIZ"
                            : "Unable to load the quiz. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadQuiz();

        return () => {
            cancelled = true;
        };
    }, [courseId, retryCount]);

    // Fetch previous attempts whenever the quiz is loaded
    // or a new attempt has been submitted.
    useEffect(() => {
        if (!quiz?._id) return;

        let cancelled = false;

        const loadQuizHistory = async () => {
            try {
                setHistoryLoading(true);
                setHistoryError("");

                const response = await getQuizHistory(quiz._id);

                if (cancelled) return;

                setQuizHistory(response.attempts);
            } catch (err: unknown) {
                console.error("Failed to load quiz history:", err);

                if (!cancelled) {
                    setHistoryError(
                        "Unable to load previous attempts."
                    );
                }
            } finally {
                if (!cancelled) {
                    setHistoryLoading(false);
                }
            }
        };

        void loadQuizHistory();

        return () => {
            cancelled = true;
        };
    }, [quiz?._id, historyRefreshCount]);

    const questions = quiz?.questions ?? [];

    const currentQuestion: QuizQuestion | undefined =
        questions[currentQuestionIndex];

    const answeredCount = Object.values(answers).filter(
        (answer) => answer.trim().length > 0
    ).length;

    const unansweredCount = questions.length - answeredCount;

    const isCurrentQuestionAnswered =
        currentQuestion !== undefined &&
        Boolean(answers[currentQuestion.id]?.trim());

    // Save an answer without losing answers to other questions.
    const handleAnswerChange = (answer: string) => {
        if (!currentQuestion || submitting) return;

        setAnswers((current) => ({
            ...current,
            [currentQuestion.id]: answer,
        }));

        setSubmitError("");
    };

    const goToPreviousQuestion = () => {
        setCurrentQuestionIndex((current) =>
            Math.max(0, current - 1)
        );
    };

    const goToNextQuestion = () => {
        setCurrentQuestionIndex((current) =>
            Math.min(questions.length - 1, current + 1)
        );
    };

    // Validate answers and submit the quiz to the backend.
    const handleSubmitQuiz = async () => {
        if (!quiz || submitting || result) return;

        const firstUnansweredIndex = questions.findIndex(
            (question) => !answers[question.id]?.trim()
        );

        if (firstUnansweredIndex !== -1) {
            setSubmitError(
                "Please answer all questions before submitting the quiz."
            );

            setCurrentQuestionIndex(firstUnansweredIndex);
            return;
        }

        const confirmed = window.confirm(
            "Are you sure you want to submit this quiz? You cannot change your answers after submission."
        );

        if (!confirmed) return;

        try {
            setSubmitting(true);
            setSubmitError("");

            const payload = {
                answers: questions.map((question) => ({
                    questionId: question.id,
                    answer: answers[question.id].trim(),
                })),
            };

            const response = await submitQuiz(quiz._id, payload);

            setResult(response.result);

            // Refresh quiz history after successful submission.
            setHistoryRefreshCount((count) => count + 1);
        } catch (err: unknown) {
            console.error("Failed to submit quiz:", err);

            const message =
                isAxiosError<{ message?: string }>(err)
                    ? err.response?.data?.message
                    : undefined;

            setSubmitError(
                message || "Unable to submit your quiz. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Start another attempt.
    const handleRetakeQuiz = () => {
        setAnswers({});
        setResult(null);
        setSubmitError("");
        setCurrentQuestionIndex(0);

        window.scrollTo({
            top: document.getElementById("course-quiz")?.offsetTop ?? 0,
            behavior: "smooth",
        });
    };

    // Previous quiz attempts.
    const historyPanel = (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">
                        Previous Attempts
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Track your assessment performance over time.
                    </p>
                </div>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {quizHistory.length}{" "}
                    {quizHistory.length === 1 ? "Attempt" : "Attempts"}
                </span>
            </div>

            {historyLoading ? (
                <div className="mt-5 animate-pulse space-y-3">
                    <div className="h-14 rounded-xl bg-slate-100" />
                    <div className="h-14 rounded-xl bg-slate-100" />
                </div>
            ) : historyError ? (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                    <p role="alert" className="text-sm text-red-700">
                        {historyError}
                    </p>
                </div>
            ) : quizHistory.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                    <p className="font-medium text-slate-700">
                        No previous attempts yet
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        Your quiz results will appear here after submission.
                    </p>
                </div>
            ) : (
                <div className="mt-5 space-y-3">
                    {quizHistory.map((attempt) => (
                        <article
                            key={`${attempt.quizId}-${attempt.attemptNumber}`}
                            className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="font-semibold text-slate-900">
                                        Attempt #{attempt.attemptNumber}
                                    </h4>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${attempt.passed
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                            }`}
                                    >
                                        {attempt.passed ? "Passed" : "Failed"}
                                    </span>
                                </div>

                                <p className="mt-1 text-xs text-slate-500">
                                    {new Date(
                                        attempt.completedAt
                                    ).toLocaleString(undefined, {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                    })}
                                </p>
                            </div>

                            <div className="flex items-center gap-5">
                                <div>
                                    <p className="text-xs text-slate-500">
                                        Score
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        {attempt.score}/{attempt.totalPoints}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-500">
                                        Percentage
                                    </p>

                                    <p className="mt-1 font-bold text-indigo-600">
                                        {attempt.percentage.toFixed(1)}%
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );

    if (loading) {
        return (
            <section
                className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"
                aria-live="polite"
                aria-busy="true"
            >
                <div className="animate-pulse space-y-4">
                    <div className="h-6 w-48 rounded bg-slate-200" />
                    <div className="h-4 w-3/4 rounded bg-slate-200" />
                    <div className="h-32 rounded-xl bg-slate-100" />
                </div>
            </section>
        );
    }

    if (error === "NO_QUIZ") {
        return (
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-xl text-indigo-600">
                    ?
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900">
                    No quiz available yet
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    There is currently no assessment available for this course.
                    Check back later.
                </p>
            </section>
        );
    }

    if (error || !quiz) {
        return (
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <h2 className="text-lg font-bold text-slate-900">
                    Unable to load quiz
                </h2>

                <p role="alert" className="mt-2 text-sm text-red-600">
                    {error || "Quiz information is unavailable."}
                </p>

                <button
                    type="button"
                    onClick={() => setRetryCount((count) => count + 1)}
                    className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                    Try Again
                </button>
            </section>
        );
    }

    if (questions.length === 0) {
        return (
            <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                <h2 className="text-lg font-bold text-slate-900">
                    No questions available
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    This assessment does not contain any questions yet.
                </p>
            </section>
        );
    }

    // Display quiz results after successful submission.
    if (result) {
        return (
            <>
                <section
                    id="course-quiz"
                    className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                    <div className="border-b border-slate-200 p-6 text-center sm:p-8">
                        <div
                            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full text-3xl ${result.passed
                                ? "bg-green-100 text-green-600"
                                : "bg-red-100 text-red-600"
                                }`}
                        >
                            {result.passed ? "✓" : "!"}
                        </div>

                        <h2 className="mt-4 text-2xl font-bold text-slate-900">
                            {result.passed
                                ? "Congratulations!"
                                : "Keep Practicing!"}
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            {result.passed
                                ? "You have successfully passed this assessment."
                                : "You did not reach the passing score. Review your answers and try again."}
                        </p>

                        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Your score
                                </p>
                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {result.score}/{result.totalPoints}
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Percentage
                                </p>
                                <p className="mt-1 text-xl font-bold text-indigo-600">
                                    {result.percentage.toFixed(1)}%
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Passing score
                                </p>
                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {result.passingScore}%
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 p-4">
                                <p className="text-xs text-slate-500">
                                    Attempt
                                </p>
                                <p className="mt-1 text-xl font-bold text-slate-900">
                                    {result.attempts}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Answer Review */}
                    <div className="p-5 sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">
                                    Answer review
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Review your answers and explanations.
                                </p>
                            </div>

                            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                {
                                    result.results.filter(
                                        (item) => item.isCorrect
                                    ).length
                                }{" "}
                                / {questions.length} correct
                            </span>
                        </div>

                        <div className="mt-6 space-y-4">
                            {questions.map((question, index) => {
                                const questionResult = result.results.find(
                                    (item) => item.questionId === question.id
                                );

                                if (!questionResult) return null;

                                return (
                                    <article
                                        key={question.id}
                                        className={`rounded-xl border p-4 sm:p-5 ${questionResult.isCorrect
                                            ? "border-green-200 bg-green-50/50"
                                            : "border-red-200 bg-red-50/50"
                                            }`}
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <h4 className="flex-1 text-sm font-semibold leading-6 text-slate-900">
                                                <span className="mr-2 text-slate-500">
                                                    Q{index + 1}.
                                                </span>
                                                {question.questionText}
                                            </h4>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${questionResult.isCorrect
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                    }`}
                                            >
                                                {questionResult.isCorrect
                                                    ? "Correct"
                                                    : "Incorrect"}
                                            </span>
                                        </div>

                                        <div className="mt-4 space-y-2 text-sm">
                                            <p className="text-slate-600">
                                                <span className="font-semibold text-slate-800">
                                                    Your answer:{" "}
                                                </span>
                                                {questionResult.answer ||
                                                    "Not answered"}
                                            </p>

                                            <p className="text-slate-600">
                                                <span className="font-semibold text-slate-800">
                                                    Correct answer:{" "}
                                                </span>
                                                {questionResult.correctAnswer}
                                            </p>

                                            <p className="text-slate-600">
                                                <span className="font-semibold text-slate-800">
                                                    Marks:{" "}
                                                </span>
                                                {questionResult.pointsEarned}/
                                                {questionResult.pointsPossible}
                                            </p>
                                        </div>

                                        {questionResult.explanation && (
                                            <div className="mt-4 rounded-lg border border-slate-200 bg-white p-3">
                                                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                                    Explanation
                                                </p>

                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {questionResult.explanation}
                                                </p>
                                            </div>
                                        )}
                                    </article>
                                );
                            })}
                        </div>

                        <div className="mt-7 flex justify-center border-t border-slate-200 pt-6">
                            <button
                                type="button"
                                onClick={handleRetakeQuiz}
                                className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Retake Quiz
                            </button>
                        </div>
                    </div>
                </section>

                {historyPanel}
            </>
        );
    }

    if (!currentQuestion) return null;

    const currentAnswer = answers[currentQuestion.id] ?? "";

    const questionOptions =
        currentQuestion.questionType === "true-false" &&
            currentQuestion.options.length === 0
            ? ["True", "False"]
            : currentQuestion.options;

    return (
        <>
            <section
                id="course-quiz"
                className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
                {/* Quiz Header */}
                <div className="border-b border-slate-200 p-5 sm:p-7">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                                Course assessment
                            </span>

                            <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
                                {quiz.title}
                            </h2>

                            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                                {quiz.description}
                            </p>
                        </div>

                        <div className="rounded-xl bg-slate-50 px-4 py-3 text-right">
                            <p className="text-xs text-slate-500">
                                Total marks
                            </p>
                            <p className="text-xl font-bold text-slate-900">
                                {quiz.totalPoints}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 p-3">
                            <p className="text-xs text-slate-500">
                                Questions
                            </p>
                            <p className="mt-1 font-bold text-slate-900">
                                {questions.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 p-3">
                            <p className="text-xs text-slate-500">
                                Passing score
                            </p>
                            <p className="mt-1 font-bold text-slate-900">
                                {quiz.passingScore}%
                            </p>
                        </div>

                        <div className="col-span-2 rounded-xl border border-slate-200 p-3 sm:col-span-1">
                            <p className="text-xs text-slate-500">
                                Answered
                            </p>
                            <p className="mt-1 font-bold text-indigo-600">
                                {answeredCount} / {questions.length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid items-start gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_220px]">
                    {/* Current Question */}
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm font-semibold text-indigo-600">
                                Question {currentQuestionIndex + 1} of{" "}
                                {questions.length}
                            </p>

                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                                {currentQuestion.questionType.replace(
                                    "-",
                                    " "
                                )}
                            </span>
                        </div>

                        <div className="mt-5">
                            <h3 className="text-lg font-semibold leading-7 text-slate-900">
                                {currentQuestion.questionText}
                            </h3>

                            <p className="mt-2 text-sm text-slate-500">
                                {currentQuestion.points}{" "}
                                {currentQuestion.points === 1
                                    ? "point"
                                    : "points"}
                            </p>
                        </div>

                        {/* Multiple Choice and True/False */}
                        {(currentQuestion.questionType ===
                            "multiple-choice" ||
                            currentQuestion.questionType ===
                            "true-false") && (
                                <div className="mt-6 space-y-3">
                                    {questionOptions.length > 0 ? (
                                        questionOptions.map((option, index) => {
                                            const selected =
                                                currentAnswer === option;

                                            return (
                                                <label
                                                    key={`${currentQuestion.id}-${index}`}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${selected
                                                        ? "border-indigo-400 bg-indigo-50 ring-1 ring-indigo-200"
                                                        : "border-slate-200 hover:border-indigo-200 hover:bg-slate-50"
                                                        }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name={`question-${currentQuestion.id}`}
                                                        value={option}
                                                        checked={selected}
                                                        onChange={() =>
                                                            handleAnswerChange(
                                                                option
                                                            )
                                                        }
                                                        disabled={submitting}
                                                        className="h-4 w-4 accent-indigo-600"
                                                    />

                                                    <span className="text-sm font-medium text-slate-700">
                                                        {option}
                                                    </span>
                                                </label>
                                            );
                                        })
                                    ) : (
                                        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                                            No answer options have been configured
                                            for this question.
                                        </p>
                                    )}
                                </div>
                            )}

                        {/* Short Answer */}
                        {currentQuestion.questionType === "short-answer" && (
                            <div className="mt-6">
                                <label
                                    htmlFor={`answer-${currentQuestion.id}`}
                                    className="mb-2 block text-sm font-semibold text-slate-700"
                                >
                                    Your answer
                                </label>

                                <textarea
                                    id={`answer-${currentQuestion.id}`}
                                    value={currentAnswer}
                                    onChange={(event) =>
                                        handleAnswerChange(event.target.value)
                                    }
                                    disabled={submitting}
                                    rows={4}
                                    placeholder="Type your answer here..."
                                    className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                                />
                            </div>
                        )}

                        {/* Question Navigation */}
                        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                            <button
                                type="button"
                                onClick={goToPreviousQuestion}
                                disabled={
                                    currentQuestionIndex === 0 || submitting
                                }
                                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                ← Previous
                            </button>

                            <span className="text-xs text-slate-500">
                                {isCurrentQuestionAnswered
                                    ? "Answer saved"
                                    : "Not answered"}
                            </span>

                            <button
                                type="button"
                                onClick={goToNextQuestion}
                                disabled={
                                    currentQuestionIndex ===
                                    questions.length - 1 || submitting
                                }
                                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next →
                            </button>
                        </div>
                    </div>

                    {/* Question Navigator */}
                    <aside className="rounded-xl border border-slate-200 p-4">
                        <h3 className="font-semibold text-slate-900">
                            Question navigator
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                            Select a question to navigate directly.
                        </p>

                        <div className="mt-4 grid grid-cols-5 gap-2 lg:grid-cols-4">
                            {questions.map((question, index) => {
                                const answered = Boolean(
                                    answers[question.id]?.trim()
                                );

                                const active =
                                    index === currentQuestionIndex;

                                return (
                                    <button
                                        key={question.id}
                                        type="button"
                                        onClick={() =>
                                            setCurrentQuestionIndex(index)
                                        }
                                        disabled={submitting}
                                        aria-label={`Go to question ${index + 1
                                            }${answered
                                                ? ", answered"
                                                : ", unanswered"
                                            }`}
                                        aria-current={
                                            active ? "step" : undefined
                                        }
                                        className={`flex h-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${active
                                            ? "border-indigo-600 bg-indigo-600 text-white"
                                            : answered
                                                ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                            }`}
                                    >
                                        {index + 1}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="h-3 w-3 rounded bg-indigo-600" />
                                Current question
                            </div>

                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="h-3 w-3 rounded bg-green-100 ring-1 ring-green-200" />
                                Answered
                            </div>

                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="h-3 w-3 rounded border border-slate-300 bg-white" />
                                Unanswered
                            </div>
                        </div>
                    </aside>
                </div>

                {/* Submission Area */}
                <div className="border-t border-slate-200 bg-slate-50 p-5 sm:p-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Ready to submit?
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                {unansweredCount === 0
                                    ? "You have answered every question."
                                    : `${unansweredCount} ${unansweredCount === 1
                                        ? "question remains"
                                        : "questions remain"
                                    } unanswered.`}
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleSubmitQuiz}
                            disabled={submitting}
                            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {submitting ? "Submitting..." : "Submit Quiz"}
                        </button>
                    </div>

                    {submitError && (
                        <p
                            role="alert"
                            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            {submitError}
                        </p>
                    )}
                </div>
            </section>

            {historyPanel}
        </>
    );
}

export default QuizSection;
