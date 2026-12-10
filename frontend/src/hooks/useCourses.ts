
import { useEffect, useState } from "react";

import { getCourses } from "../services/courseService";

import type {
    Course,
    CourseLevel,
    CoursePagination,
    CourseSortBy,
    CourseSortOrder,
} from "../types";

interface UseCoursesParams {
    search: string;
    category: string;
    level: CourseLevel | "";
    minPrice: string;
    maxPrice: string;
    minRating: string;
    sortBy: CourseSortBy;
    sortOrder: CourseSortOrder;
    page: number;
    retry: number;
}

function useCourses({
    search,
    category,
    level,
    minPrice,
    maxPrice,
    minRating,
    sortBy,
    sortOrder,
    page,
    retry,
}: UseCoursesParams) {
    const [courses, setCourses] = useState<Course[]>([]);
    const [pagination, setPagination] =
        useState<CoursePagination | null>(null);
    const [totalCourses, setTotalCourses] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        const timer = window.setTimeout(async () => {
            if (
                minPrice !== "" &&
                maxPrice !== "" &&
                Number(minPrice) > Number(maxPrice)
            ) {
                setLoading(false);
                setError("Minimum price cannot exceed maximum price.");
                return;
            }

            setLoading(true);
            setError("");

            try {
                const result = await getCourses({
                    q: search.trim() || undefined,
                    category: category.trim() || undefined,
                    level: level || undefined,
                    minPrice: minPrice === "" ? undefined : Number(minPrice),
                    maxPrice: maxPrice === "" ? undefined : Number(maxPrice),
                    minRating: minRating === "" ? undefined : Number(minRating),
                    sortBy,
                    sortOrder,
                    page,
                    limit: 9,
                });

                if (!result.success || !Array.isArray(result.courses)) {
                    throw new Error(
                        "The courses API returned an unexpected response."
                    );
                }

                if (!cancelled) {
                    setCourses(result.courses);
                    setPagination(result.pagination);
                    setTotalCourses(result.totalCourses);
                }
            } catch (err) {
                console.error("Failed to load courses:", err);

                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load courses."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }, 300);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [
        search,
        category,
        level,
        minPrice,
        maxPrice,
        minRating,
        sortBy,
        sortOrder,
        page,
        retry,
    ]);

    return {
        courses,
        pagination,
        totalCourses,
        loading,
        error,
    };
}

export default useCourses;

