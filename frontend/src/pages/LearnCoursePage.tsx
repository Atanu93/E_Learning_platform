import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import { useAuth } from "../context/AuthContext";
import { getCourseById } from "../services/courseService";
import {
    completeCourseLesson,
    getCourseProgress,
    updateLastAccessedLesson,
} from "../services/userService";

import type { Course, CourseLesson } from "../types";
import type { CourseProgress } from "../services/userService";

import QuizSection from "../components/features/quizzes/QuizSection";

function LearnCoursePage() {
    const { courseId } = useParams<{ courseId: string }>();
    const { user } = useAuth();

    const [course, setCourse] = useState<Course | null>(null);
    const [progress, setProgress] = useState<CourseProgress | null>(null);
    const [activeLessonId, setActiveLessonId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [completing, setCompleting] = useState(false);
    const [retryCount, setRetryCount] = useState(0);

    const lessons = useMemo(
        () => course?.modules.flatMap((module) => module.lessons) ?? [],
        [course]
    );

    const activeLesson = useMemo(
        () => lessons.find((lesson) => lesson.id === activeLessonId) ?? null,
        [lessons, activeLessonId]
    );

    const activeLessonIndex = lessons.findIndex(
        (lesson) => lesson.id === activeLessonId
    );

    const isCurrentLessonCompleted =
        activeLesson !== null &&
        progress?.completedLessons.includes(activeLesson.id) === true;

    const completedLessonCount = progress?.completedLessons.length ?? 0;

    const allLessonsCompleted =
        lessons.length > 0 && completedLessonCount >= lessons.length;

    useEffect(() => {
        let cancelled = false;

        const loadLearningData = async () => {
            if (!courseId || !user?.id) {
                setError("Unable to identify your account or course.");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");
                setActionError("");

                const [courseData, progressData] = await Promise.all([
                    getCourseById(courseId),
                    getCourseProgress(user.id, courseId),
                ]);

                if (cancelled) return;

                setCourse(courseData);
                setProgress(progressData);

                const allLessons =
                    courseData.modules.flatMap((module) => module.lessons);

                const savedLessonExists = allLessons.some(
                    (lesson) =>
                        lesson.id === progressData.lastAccessedLessonId
                );

                setActiveLessonId(
                    savedLessonExists
                        ? progressData.lastAccessedLessonId ?? ""
                        : allLessons[0]?.id ?? ""
                );
            } catch (err: unknown) {
                console.error("Failed to load learning interface:", err);

                if (!cancelled) {
                    setError(
                        "We couldn't load this course. Make sure you are enrolled and try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadLearningData();

        return () => {
            cancelled = true;
        };
    }, [courseId, user?.id, retryCount]);

    const selectLesson = async (lesson: CourseLesson) => {
        setActiveLessonId(lesson.id);
        setActionError("");

        if (!user?.id || !courseId) return;

        // Update local state immediately so the interface stays in sync.
        setProgress((current) =>
            current
                ? {
                    ...current,
                    lastAccessedLessonId: lesson.id,
                }
                : current
        );

        try {
            await updateLastAccessedLesson(
                user.id,
                courseId,
                lesson.id
            );
        } catch (err: unknown) {
            // Navigation should still work if saving the last lesson fails.
            console.error("Failed to update last accessed lesson:", err);
            setActionError(
                "Your lesson opened, but we couldn't save your last accessed position."
            );
        }
    };

    const handleCompleteLesson = async () => {
        if (
            !user?.id ||
            !courseId ||
            !activeLesson ||
            !progress ||
            completing ||
            isCurrentLessonCompleted
        ) {
            return;
        }

        try {
            setCompleting(true);
            setActionError("");

            const result = await completeCourseLesson(
                user.id,
                courseId,
                activeLesson.id
            );

            setProgress((current) =>
                current
                    ? {
                        ...current,
                        completedLessons: result.completedLessons,
                        completedCount: result.completedCount,
                        totalLessons: result.totalLessons,
                        progressPercentage: result.progressPercentage,
                        isCompleted: result.isCompleted,
                        lastAccessedLessonId: activeLesson.id,
                    }
                    : current
            );
        } catch (err: unknown) {
            console.error("Failed to complete lesson:", err);
            setActionError(
                "We couldn't save your lesson progress. Please try again."
            );
        } finally {
            setCompleting(false);
        }
    };

    const goToPreviousLesson = () => {
        if (activeLessonIndex > 0) {
            const previousLesson = lessons[activeLessonIndex - 1];
            void selectLesson(previousLesson);
        }
    };

    const goToNextLesson = () => {
        if (activeLessonIndex < lessons.length - 1) {
            const nextLesson = lessons[activeLessonIndex + 1];
            void selectLesson(nextLesson);
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-slate-50 px-4 py-10">
                <div className="mx-auto max-w-7xl animate-pulse">
                    <div className="mb-6 h-5 w-32 rounded bg-slate-200" />
                    <div className="mb-8 h-8 w-2/3 rounded bg-slate-200" />

                    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
                        <div className="h-125 rounded-2xl bg-slate-200" />
                        <div className="h-125 rounded-2xl bg-slate-200" />
                    </div>
                </div>
            </main>
        );
    }

    if (error || !course || !progress) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
                <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <h1 className="text-xl font-bold text-slate-900">
                        Unable to open course
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                        {error || "Course information is unavailable."}
                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setError("");
                                setRetryCount((count) => count + 1);
                            }}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                            Try Again
                        </button>

                        <Link
                            to="/my-courses"
                            className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                            My Courses
                        </Link>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-6">
                    <Link
                        to="/my-courses"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
                    >
                        <span aria-hidden="true">←</span>
                        Back to My Courses
                    </Link>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {course.title}
                    </h1>

                    <p className="mt-2 text-sm text-slate-600">
                        {course.instructor}
                    </p>
                </div>

                {/* Course Progress */}
                <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Your learning progress
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {progress.completedCount} of{" "}
                                {progress.totalLessons} lessons completed
                            </p>
                        </div>

                        <span className="text-lg font-bold text-indigo-600">
                            {progress.progressPercentage}%
                        </span>
                    </div>

                    <div
                        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label="Course completion"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress.progressPercentage}
                    >
                        <div
                            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                            style={{
                                width: `${progress.progressPercentage}%`,
                            }}
                        />
                    </div>

                    {progress.isCompleted && (
                        <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                            <p className="font-semibold text-green-800">
                                🎉 Congratulations! Course completed!
                            </p>
                            <p className="mt-1 text-sm text-green-700">
                                You have successfully completed all the lessons
                                in this course.
                            </p>
                        </div>
                    )}
                </section>

                {/* Learning Layout */}
                <div className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
                    {/* Course Curriculum */}
                    <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="border-b border-slate-200 p-5">
                            <h2 className="font-bold text-slate-900">
                                Course Content
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {completedLessonCount} of {lessons.length} lessons
                                completed
                            </p>
                        </div>

                        <div className="max-h-162.5 overflow-y-auto">
                            {course.modules.map((module, moduleIndex) => (
                                <section
                                    key={module.id}
                                    className="border-b border-slate-100 last:border-b-0"
                                >
                                    <div className="bg-slate-50 px-5 py-4">
                                        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                                            Module {moduleIndex + 1}
                                        </p>

                                        <h3 className="mt-1 text-sm font-bold text-slate-900">
                                            {module.title}
                                        </h3>

                                        {module.description && (
                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {module.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="p-2">
                                        {module.lessons.map((lesson, lessonIndex) => {
                                            const completed =
                                                progress.completedLessons.includes(
                                                    lesson.id
                                                );

                                            const active =
                                                lesson.id === activeLessonId;

                                            return (
                                                <button
                                                    key={lesson.id}
                                                    type="button"
                                                    onClick={() =>
                                                        void selectLesson(lesson)
                                                    }
                                                    aria-current={
                                                        active ? "step" : undefined
                                                    }
                                                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${active
                                                            ? "bg-indigo-50 ring-1 ring-indigo-200"
                                                            : "hover:bg-slate-50"
                                                        }`}
                                                >
                                                    <span
                                                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${completed
                                                                ? "bg-green-100 text-green-700"
                                                                : active
                                                                    ? "bg-indigo-600 text-white"
                                                                    : "bg-slate-100 text-slate-500"
                                                            }`}
                                                    >
                                                        {completed
                                                            ? "✓"
                                                            : lessonIndex + 1}
                                                    </span>

                                                    <span className="min-w-0 flex-1">
                                                        <span
                                                            className={`block text-sm font-medium ${active
                                                                    ? "text-indigo-700"
                                                                    : "text-slate-700"
                                                                }`}
                                                        >
                                                            {lesson.title}
                                                        </span>

                                                        <span className="mt-1 block text-xs text-slate-400">
                                                            {lesson.duration} min
                                                            {completed
                                                                ? " · Completed"
                                                                : active
                                                                    ? " · In progress"
                                                                    : ""}
                                                        </span>
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </section>
                            ))}
                        </div>
                    </aside>

                    {/* Lesson Content */}
                    <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        {activeLesson ? (
                            <>
                                <div className="border-b border-slate-200 p-5 sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <p className="text-sm font-semibold text-indigo-600">
                                            Lesson {activeLessonIndex + 1} of{" "}
                                            {lessons.length}
                                        </p>

                                        {isCurrentLessonCompleted && (
                                            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                                ✓ Completed
                                            </span>
                                        )}
                                    </div>

                                    <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">
                                        {activeLesson.title}
                                    </h2>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {activeLesson.duration} minutes
                                    </p>
                                </div>

                                <div className="min-h-75 p-5 sm:p-7">
                                    <div className="whitespace-pre-wrap text-sm leading-8 text-slate-700 sm:text-base">
                                        {activeLesson.content}
                                    </div>
                                </div>

                                {actionError && (
                                    <div
                                        role="alert"
                                        className="mx-5 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 sm:mx-7"
                                    >
                                        {actionError}
                                    </div>
                                )}

                                {allLessonsCompleted && (
                                    <div className="mx-5 mb-4 rounded-xl border border-green-200 bg-green-50 p-4 sm:mx-7">
                                        <p className="font-semibold text-green-800">
                                            You have completed every lesson!
                                        </p>
                                        <p className="mt-1 text-sm text-green-700">
                                            Great work. You can review the lessons
                                            or attempt the course quiz below.
                                        </p>
                                    </div>
                                )}

                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:p-6">
                                    <button
                                        type="button"
                                        onClick={goToPreviousLesson}
                                        disabled={activeLessonIndex <= 0}
                                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        ← Previous
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => void handleCompleteLesson()}
                                        disabled={
                                            completing ||
                                            isCurrentLessonCompleted
                                        }
                                        className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition ${isCurrentLessonCompleted
                                                ? "cursor-default bg-green-100 text-green-700"
                                                : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
                                            }`}
                                    >
                                        {completing
                                            ? "Saving..."
                                            : isCurrentLessonCompleted
                                                ? "✓ Completed"
                                                : "Mark as Complete"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={goToNextLesson}
                                        disabled={
                                            activeLessonIndex >=
                                            lessons.length - 1
                                        }
                                        className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Next →
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="p-10 text-center">
                                <h2 className="text-lg font-bold text-slate-900">
                                    No lessons available
                                </h2>

                                <p className="mt-2 text-sm text-slate-600">
                                    This course does not have any lessons yet.
                                </p>
                            </div>
                        )}
                    </section>
                </div>

                {/* Course Quiz */}
                <QuizSection courseId={courseId!} />
            </div>
        </main>
    );
}

export default LearnCoursePage;
