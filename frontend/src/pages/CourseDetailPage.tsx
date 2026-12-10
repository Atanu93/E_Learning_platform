import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";

import { getCourseById } from "../services/courseService";
import {
    enrollInCourse,
    getUserProfile,
} from "../services/userService";

import { getCourseCoverImage } from "../constants/courseImages";
import { useAuth } from "../context/AuthContext";

import type { Course } from "../types";

function CourseDetailPage() {
    const { id } = useParams<{ id: string }>();

    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [course, setCourse] = useState<Course | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [imageFailed, setImageFailed] = useState(false);

    // Enrollment states
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [checkingEnrollment, setCheckingEnrollment] = useState(false);
    const [enrolling, setEnrolling] = useState(false);
    const [enrollmentMessage, setEnrollmentMessage] = useState("");
    const [enrollmentError, setEnrollmentError] = useState("");

    // Load course details
    useEffect(() => {
        let cancelled = false;

        const loadCourse = async () => {
            if (!id) {
                setError("Course ID is missing.");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");
            setCourse(null);
            setImageFailed(false);

            // Reset enrollment state when changing courses
            setIsEnrolled(false);
            setEnrollmentMessage("");
            setEnrollmentError("");

            try {
                const result = await getCourseById(id);

                if (!cancelled) {
                    setCourse(result);
                }
            } catch (err) {
                console.error("Failed to load course details:", err);

                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load course details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadCourse();

        return () => {
            cancelled = true;
        };
    }, [id]);

    // Check whether the current user is already enrolled
    useEffect(() => {
        let cancelled = false;

        const checkEnrollment = async () => {
            if (!isAuthenticated || !user?.id || !course?._id) {
                setIsEnrolled(false);
                setCheckingEnrollment(false);
                return;
            }

            try {
                setCheckingEnrollment(true);

                const profile = await getUserProfile(user.id);

                if (!cancelled) {
                    setIsEnrolled(
                        profile.enrolledCourses.some(
                            (courseId) => courseId === course._id
                        )
                    );
                }
            } catch (err) {
                console.error("Failed to check course enrollment:", err);
            } finally {
                if (!cancelled) {
                    setCheckingEnrollment(false);
                }
            }
        };

        void checkEnrollment();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, user?.id, course?._id]);

    // Enroll the current user in the course
    const handleEnrollment = async () => {
        if (!course) return;

        if (!isAuthenticated || !user?.id) {
            navigate("/login", {
                state: {
                    from: `/courses/${encodeURIComponent(course._id)}`,
                },
            });
            return;
        }

        if (isEnrolled || enrolling || checkingEnrollment) return;

        try {
            setEnrolling(true);
            setEnrollmentError("");
            setEnrollmentMessage("");

            const response = await enrollInCourse(user.id, course._id);

            if (!response.success) {
                throw new Error(response.message || "Enrollment failed.");
            }

            setIsEnrolled(true);

            setCourse((currentCourse) =>
                currentCourse
                    ? {
                        ...currentCourse,
                        students: currentCourse.students + 1,
                    }
                    : currentCourse
            );

            setEnrollmentMessage(
                response.message ||
                "You have successfully enrolled in this course."
            );
        } catch (err: unknown) {
            console.error("Course enrollment failed:", err);

            setEnrollmentError(
                err instanceof Error
                    ? err.message
                    : "Unable to enroll in this course. Please try again."
            );
        } finally {
            setEnrolling(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <main
                className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
                aria-live="polite"
                aria-busy="true"
            >
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />

                <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
                    <div className="space-y-5">
                        <div className="h-6 w-28 animate-pulse rounded-full bg-slate-200" />
                        <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
                        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                        <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
                        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                        <div className="aspect-video animate-pulse bg-slate-200" />
                        <div className="space-y-4 p-6">
                            <div className="h-8 w-32 animate-pulse rounded bg-slate-200" />
                            <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // Error state
    if (error || !course) {
        return (
            <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl text-red-500">
                    !
                </div>

                <h1 className="mt-5 text-2xl font-bold text-slate-900">
                    Course unavailable
                </h1>

                <p role="alert" className="mt-3 text-sm leading-6 text-red-600">
                    {error || "This course could not be found."}
                </p>

                <Link
                    to="/"
                    className="mt-6 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    Back to courses
                </Link>
            </main>
        );
    }

    const price =
        course.price === 0
            ? "Free"
            : new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(course.price);

    const modules = course.modules ?? [];

    return (
        <main className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

                {/* Back navigation */}
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 transition hover:text-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                    <span aria-hidden="true">←</span>
                    Back to courses
                </Link>

                {/* Course introduction and summary */}
                <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">

                    {/* Course information */}
                    <section className="min-w-0 py-2">
                        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                            {course.category}
                        </span>

                        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                            {course.title}
                        </h1>

                        <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600">
                            {course.description}
                        </p>

                        {/* Course metadata */}
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-slate-600">
                            <span className="inline-flex items-center gap-2">
                                <span aria-hidden="true">👤</span>
                                {course.instructor}
                            </span>

                            <span className="inline-flex items-center gap-2">
                                <span className="text-amber-500" aria-hidden="true">
                                    ★
                                </span>
                                <span className="font-semibold text-slate-900">
                                    {(course.rating ?? 0).toFixed(1)}
                                </span>
                                <span className="text-slate-400">/ 5</span>
                            </span>

                            <span className="inline-flex items-center gap-2">
                                <span aria-hidden="true">◷</span>
                                {course.duration} hours
                            </span>

                            <span className="inline-flex items-center gap-2 capitalize">
                                <span aria-hidden="true">▤</span>
                                {course.level}
                            </span>
                        </div>

                        {/* Course tags */}
                        {course.tags?.length > 0 && (
                            <div className="mt-6 flex flex-wrap gap-2">
                                {course.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Additional course information */}
                        <div className="mt-8 grid grid-cols-2 gap-4 sm:max-w-lg">
                            <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="text-sm text-slate-500">
                                    Course duration
                                </p>
                                <p className="mt-1 text-lg font-semibold text-slate-900">
                                    {course.duration} hours
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-4">
                                <p className="text-sm text-slate-500">
                                    Students enrolled
                                </p>
                                <p className="mt-1 text-lg font-semibold text-slate-900">
                                    {(course.students ?? 0).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Course cover and price */}
                    <aside className="h-fit overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-6">
                        <div className="aspect-video overflow-hidden bg-slate-100">
                            {!imageFailed ? (
                                <img
                                    src={getCourseCoverImage(course)}
                                    alt={`${course.title} course cover`}
                                    className="h-full w-full object-cover"
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400">
                                    <span className="text-4xl" aria-hidden="true">
                                        ▧
                                    </span>
                                    <span className="text-sm font-medium">
                                        Course cover unavailable
                                    </span>
                                </div>
                            )}
                        </div>

                        <div className="p-6">
                            <p
                                className={`text-3xl font-bold ${course.price === 0
                                    ? "text-emerald-600"
                                    : "text-slate-900"
                                    }`}
                            >
                                {price}
                            </p>

                            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                                <span aria-hidden="true">👥</span>
                                {(course.students ?? 0).toLocaleString()} students enrolled
                            </p>

                            <div className="my-5 border-t border-slate-100" />

                            <p className="text-sm leading-6 text-slate-600">
                                Explore the modules and lessons below to understand what this
                                course covers.
                            </p>

                            <a
                                href="#course-curriculum"
                                className="mt-5 inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                            >
                                Explore curriculum
                            </a>

                            {/* Enrollment feedback */}
                            {enrollmentError && (
                                <p
                                    role="alert"
                                    className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
                                >
                                    {enrollmentError}
                                </p>
                            )}

                            {enrollmentMessage && (
                                <p
                                    role="status"
                                    className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
                                >
                                    {enrollmentMessage}
                                </p>
                            )}

                            {/* Enrollment action */}
                            {isEnrolled ? (
                                <Link
                                    to="/my-courses"
                                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                                >
                                    Go to My Courses
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleEnrollment}
                                    disabled={enrolling || checkingEnrollment}
                                    className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                                >
                                    {checkingEnrollment
                                        ? "Checking enrollment..."
                                        : enrolling
                                            ? "Enrolling..."
                                            : "Enroll Now"}
                                </button>
                            )}
                        </div>
                    </aside>
                </div>

                {/* Course curriculum */}
                <section id="course-curriculum" className="mt-12 scroll-mt-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                                Course curriculum
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">
                                Explore the modules and lessons included in this course.
                            </p>
                        </div>

                        <span className="rounded-full bg-white px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-200">
                            {modules.length}{" "}
                            {modules.length === 1 ? "module" : "modules"}
                        </span>
                    </div>

                    {modules.length === 0 ? (
                        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                            <div
                                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-xl text-indigo-600"
                                aria-hidden="true"
                            >
                                ▤
                            </div>

                            <h3 className="mt-4 font-semibold text-slate-900">
                                Curriculum coming soon
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                No module details are available for this course yet.
                            </p>
                        </div>
                    ) : (
                        <div className="mt-6 space-y-4">
                            {modules.map((module, index) => (
                                <article
                                    key={module.id || `${module.title}-${index}`}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                                >
                                    {/* Module heading */}
                                    <div className="flex items-start gap-4 border-b border-slate-100 p-5 sm:p-6">
                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-lg font-semibold text-slate-900">
                                                {module.title}
                                            </h3>

                                            {module.description && (
                                                <p className="mt-1 text-sm leading-6 text-slate-600">
                                                    {module.description}
                                                </p>
                                            )}

                                            <p className="mt-2 text-xs text-slate-400">
                                                {module.lessons?.length ?? 0}{" "}
                                                {(module.lessons?.length ?? 0) === 1
                                                    ? "lesson"
                                                    : "lessons"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Module lessons */}
                                    {module.lessons?.length > 0 ? (
                                        <div className="divide-y divide-slate-100">
                                            {module.lessons.map((lesson, lessonIndex) => (
                                                <div
                                                    key={
                                                        lesson.id ||
                                                        `${lesson.title}-${lessonIndex}`
                                                    }
                                                    className="flex gap-4 p-5 transition hover:bg-slate-50 sm:px-6"
                                                >
                                                    <span
                                                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-indigo-600"
                                                        aria-hidden="true"
                                                    >
                                                        ▶
                                                    </span>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <h4 className="font-medium text-slate-900">
                                                                {lesson.title}
                                                            </h4>

                                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                                                {lesson.duration} min
                                                            </span>
                                                        </div>

                                                        {lesson.content && (
                                                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                                                {lesson.content}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="p-5 text-sm text-slate-500 sm:px-6">
                                            No lessons are available in this module yet.
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default CourseDetailPage;
