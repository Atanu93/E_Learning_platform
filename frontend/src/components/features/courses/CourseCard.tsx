import { Link } from "react-router";
import { useState } from "react";
import type { Course } from "../../../types";

import { getCourseCoverImage } from "../../../constants/courseImages";

interface CourseCardProps {
    course: Course;
}

function CourseCard({ course }: CourseCardProps) {
    const [imageFailed, setImageFailed] = useState(false);

    const price =
        course.price === 0
            ? "Free"
            : new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
            }).format(course.price);

    return (
        <Link
            to={`/courses/${encodeURIComponent(course._id)}`}
            className="group block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
            <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 ease-out group-hover:-translate-y-1 group-hover:border-indigo-200 group-hover:shadow-xl">
                <div className="relative aspect-video overflow-hidden bg-linear-to-br from-slate-100 to-slate-200">
                    {course.image && !imageFailed ? (
                        <img
                            src={getCourseCoverImage(course)}
                            alt={course.title}
                            className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                            onError={() => setImageFailed(true)}
                        />
                    ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                className="h-10 w-10"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
                                />
                            </svg>
                            <span className="text-sm font-medium">
                                Course preview
                            </span>
                        </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-900/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold capitalize text-indigo-700 shadow-sm ring-1 ring-black/5 backdrop-blur-sm">
                        {course.level}
                    </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                    <span className="inline-flex w-fit items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-600">
                        {course.category}
                    </span>

                    <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600">
                        {course.title}
                    </h3>

                    <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            className="h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                            />
                        </svg>
                        <span className="truncate">{course.instructor}</span>
                    </p>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">
                        {course.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                        <span className="flex items-center gap-1 font-semibold text-amber-500">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="h-4 w-4"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.006z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            {course.rating.toFixed(1)}
                        </span>

                        <span className="flex items-center gap-1.5 text-slate-500">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                className="h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            {course.duration} hours
                        </span>

                        <span
                            className={`font-bold ${course.price === 0
                                ? "text-emerald-600"
                                : "text-slate-900"
                                }`}
                        >
                            {price}
                        </span>
                    </div>
                </div>
            </article>
        </Link>
    );
}

export default CourseCard;
