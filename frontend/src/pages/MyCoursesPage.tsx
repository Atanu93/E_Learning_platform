import { useEffect, useState } from "react";
import { Link } from "react-router";

import { useAuth } from "../context/AuthContext";
import {
    getEnrolledCourses,
    getCourseProgress,
} from "../services/userService";

import type { Course } from "../types";

type CourseProgress = NonNullable<Awaited<ReturnType<typeof getCourseProgress>>>;

import CourseCard from "../components/features/courses/CourseCard";

function MyCoursesPage() {
    const { user } = useAuth();

    const [courses, setCourses] = useState<Course[]>([]);
    const [progressByCourse, setProgressByCourse] = useState<
        Record<string, CourseProgress | null>
    >({});

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    // Fetch enrolled courses and their individual learning progress.
    useEffect(() => {
        let cancelled = false;

        const fetchDashboardData = async () => {
            if (!user?.id) {
                setLoading(false);
                setError(
                    "Unable to identify your account. Please sign in again."
                );
                return;
            }

            try {
                setLoading(true);
                setError("");

                const enrolledCourses = await getEnrolledCourses(user.id);

                if (cancelled) return;

                setCourses(enrolledCourses);

                // No progress requests are needed when there are no courses.
                if (enrolledCourses.length === 0) {
                    setProgressByCourse({});
                    return;
                }

                // Fetch progress independently so one failed request
                // does not prevent other courses from displaying.
                const progressResults = await Promise.allSettled(
                    enrolledCourses.map((course) =>
                        getCourseProgress(user.id, course._id)
                    )
                );

                if (cancelled) return;

                const progressMap: Record<
                    string,
                    CourseProgress | null
                > = {};

                progressResults.forEach((result, index) => {
                    const courseId = enrolledCourses[index]._id;

                    if (result.status === "fulfilled") {
                        progressMap[courseId] = result.value;
                    } else {
                        console.error(
                            `Failed to fetch progress for course ${courseId}:`,
                            result.reason
                        );

                        progressMap[courseId] = null;
                    }
                });

                setProgressByCourse(progressMap);
            } catch (err: unknown) {
                console.error("Failed to fetch dashboard data:", err);

                if (!cancelled) {
                    setError(
                        "We couldn't load your courses. Please try again."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void fetchDashboardData();

        return () => {
            cancelled = true;
        };
    }, [user?.id, retryCount]);

    // Calculate dashboard statistics using available progress data.
    const availableProgress = Object.values(progressByCourse).filter(
        (progress): progress is CourseProgress => progress !== null
    );

    const completedCourses = availableProgress.filter(
        (progress) => progress.isCompleted
    ).length;

    const completedLessons = availableProgress.reduce(
        (total, progress) => total + progress.completedCount,
        0
    );

    const averageProgress =
        availableProgress.length > 0
            ? Math.round(
                availableProgress.reduce(
                    (total, progress) =>
                        total + progress.progressPercentage,
                    0
                ) / availableProgress.length
            )
            : 0;

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                {/* Page Header */}
                <div className="mb-8">
                    <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
                        Your Learning Space
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                        My Courses
                    </h1>

                    <p className="mt-3 max-w-2xl text-slate-600">
                        Continue learning, explore your enrolled courses,
                        and keep making progress toward your goals.
                    </p>
                </div>

                {/* Loading State */}
                {loading && (
                    <div
                        className="space-y-8"
                        aria-label="Loading learning dashboard"
                        aria-busy="true"
                    >
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-28 animate-pulse rounded-2xl bg-slate-200"
                                />
                            ))}
                        </div>

                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {Array.from({ length: 3 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                                >
                                    <div className="aspect-video animate-pulse bg-slate-200" />

                                    <div className="space-y-4 p-5">
                                        <div className="h-5 w-24 animate-pulse rounded bg-slate-200" />
                                        <div className="h-6 w-3/4 animate-pulse rounded bg-slate-200" />
                                        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Error State */}
                {!loading && error && (
                    <div className="rounded-2xl border border-red-200 bg-white px-6 py-12 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                className="h-7 w-7"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3.75m0 3h.008M10.29 3.86 1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                                />
                            </svg>
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-slate-900">
                            Something went wrong
                        </h2>

                        <p className="mt-2 text-sm text-slate-600">
                            {error}
                        </p>

                        <button
                            type="button"
                            onClick={() => setRetryCount((count) => count + 1)}
                            className="mt-6 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && courses.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="h-8 w-8"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 6.75 3.75 3.75v14.25L12 21l8.25-3V3.75L12 6.75zm0 0V21m-8.25-3 8.25-3 8.25 3"
                                />
                            </svg>
                        </div>

                        <h2 className="mt-5 text-xl font-bold text-slate-900">
                            No courses yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                            You haven't enrolled in any courses. Explore our
                            course catalog and find something new to learn.
                        </p>

                        <Link
                            to="/"
                            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                        >
                            Explore Courses
                        </Link>
                    </div>
                )}

                {/* Learning Dashboard */}
                {!loading && !error && courses.length > 0 && (
                    <>
                        {/* Dashboard Statistics */}
                        <section className="mb-10">
                            <div className="mb-5">
                                <h2 className="text-xl font-bold text-slate-900">
                                    Your learning overview
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Track your learning activity and achievements.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.75"
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 014 16.5v-11zM4 16.5A2.5 2.5 0 016.5 14H20"
                                            />
                                        </svg>
                                    </div>

                                    <p className="mt-4 text-sm text-slate-500">
                                        Enrolled courses
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-900">
                                        {courses.length}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.75"
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="m5 12 4 4L19 6"
                                            />
                                            <circle cx="12" cy="12" r="10" />
                                        </svg>
                                    </div>

                                    <p className="mt-4 text-sm text-slate-500">
                                        Completed courses
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-900">
                                        {completedCourses}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.75"
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M12 6v6l4 2"
                                            />
                                            <circle cx="12" cy="12" r="10" />
                                        </svg>
                                    </div>

                                    <p className="mt-4 text-sm text-slate-500">
                                        Lessons completed
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-900">
                                        {completedLessons}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.75"
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6"
                                            />
                                        </svg>
                                    </div>

                                    <p className="mt-4 text-sm text-slate-500">
                                        Average progress
                                    </p>

                                    <p className="mt-1 text-2xl font-bold text-slate-900">
                                        {averageProgress}%
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Enrolled Courses */}
                        <section>
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        Your enrolled courses
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Pick up where you left off.
                                    </p>
                                </div>

                                <Link
                                    to="/"
                                    className="text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
                                >
                                    Explore More Courses →
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {courses.map((course) => {
                                    const progress =
                                        progressByCourse[course._id];

                                    return (
                                        <div
                                            key={course._id}
                                            className="flex flex-col gap-3"
                                        >
                                            <CourseCard course={course} />

                                            {/* Individual Course Progress */}
                                            <div className="rounded-xl border border-slate-200 bg-white p-4">
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="text-sm font-semibold text-slate-700">
                                                        Learning progress
                                                    </span>

                                                    {progress ? (
                                                        <span className="text-sm font-bold text-indigo-600">
                                                            {progress.progressPercentage}%
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            Unavailable
                                                        </span>
                                                    )}
                                                </div>

                                                <div
                                                    className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
                                                    role="progressbar"
                                                    aria-label={`Progress for ${course.title}`}
                                                    aria-valuemin={0}
                                                    aria-valuemax={100}
                                                    aria-valuenow={
                                                        progress?.progressPercentage ?? 0
                                                    }
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                                                        style={{
                                                            width: `${progress?.progressPercentage ?? 0}%`,
                                                        }}
                                                    />
                                                </div>

                                                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
                                                    {progress ? (
                                                        <>
                                                            <span>
                                                                {progress.completedCount} of{" "}
                                                                {progress.totalLessons} lessons
                                                            </span>

                                                            <span
                                                                className={
                                                                    progress.isCompleted
                                                                        ? "font-semibold text-green-600"
                                                                        : ""
                                                                }
                                                            >
                                                                {progress.isCompleted
                                                                    ? "Completed"
                                                                    : "In progress"}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span>
                                                            Progress information unavailable
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <Link
                                                to={`/learn/${encodeURIComponent(course._id)}`}
                                                className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                                            >
                                                {progress?.isCompleted
                                                    ? "Review Course →"
                                                    : "Continue Learning →"}
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    </>
                )}
            </div>
        </main>
    );
}

export default MyCoursesPage;
