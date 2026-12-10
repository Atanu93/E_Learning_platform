import { useState } from "react";

import CourseSearch from "../components/features/courses/CourseSearch";
import CourseFilters from "../components/features/courses/CourseFilters";
import CourseList from "../components/features/courses/CourseList";
import ErrorState from "../components/common/ErrorState";

import useCourses from "../hooks/useCourses";
import usePagination from "../hooks/usePagination";

import type {
    CourseLevel,
    CourseSortBy,
    CourseSortOrder,
} from "../types";

function CourseCatalog() {
    // Search and filter states
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [level, setLevel] = useState<CourseLevel | "">("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [minRating, setMinRating] = useState("");

    // Sorting states
    const [sortBy, setSortBy] = useState<CourseSortBy>("createdAt");
    const [sortOrder, setSortOrder] = useState<CourseSortOrder>("desc");

    // Retry state
    const [retry, setRetry] = useState(0);

    // Pagination
    const {
        page,
        goToNextPage,
        goToPreviousPage,
        resetPage,
    } = usePagination();

    // Fetch courses
    const {
        courses,
        pagination,
        totalCourses,
        loading,
        error,
    } = useCourses({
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
    });

    // Clear all filters and restore default sorting
    const clearFilters = () => {
        setSearch("");
        setCategory("");
        setLevel("");
        setMinPrice("");
        setMaxPrice("");
        setMinRating("");

        setSortBy("createdAt");
        setSortOrder("desc");

        resetPage();
    };

    // Check whether any filter is active
    const hasActiveFilters =
        search !== "" ||
        category !== "" ||
        level !== "" ||
        minPrice !== "" ||
        maxPrice !== "" ||
        minRating !== "";

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Page heading */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                        Explore Courses
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Discover courses and build skills at your own pace.
                    </p>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <CourseSearch
                        search={search}
                        onSearchChange={(value) => {
                            setSearch(value);
                            resetPage();
                        }}
                    />
                </div>

                {/* Filters and sorting */}
                <div className="mb-6">
                    <CourseFilters
                        category={category}
                        level={level}
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        minRating={minRating}
                        sortBy={sortBy}
                        sortOrder={sortOrder}
                        onCategoryChange={(value) => {
                            setCategory(value);
                            resetPage();
                        }}
                        onLevelChange={(value) => {
                            setLevel(value);
                            resetPage();
                        }}
                        onMinPriceChange={(value) => {
                            setMinPrice(value);
                            resetPage();
                        }}
                        onMaxPriceChange={(value) => {
                            setMaxPrice(value);
                            resetPage();
                        }}
                        onMinRatingChange={(value) => {
                            setMinRating(value);
                            resetPage();
                        }}
                        onSortChange={(nextSortBy, nextSortOrder) => {
                            setSortBy(nextSortBy);
                            setSortOrder(nextSortOrder);
                            resetPage();
                        }}
                        onClear={clearFilters}
                    />
                </div>

                {/* Results information */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-gray-600">
                        {loading
                            ? "Loading courses..."
                            : `${totalCourses} ${totalCourses === 1 ? "course" : "courses"} found`}
                    </p>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                {/* Error state and course list */}
                {error ? (
                    <ErrorState
                        message={error}
                        onRetry={() => setRetry((previous) => previous + 1)}
                    />
                ) : (
                    <CourseList
                        courses={courses}
                        loading={loading}
                        onClear={clearFilters}
                    />
                )}

                {/* Pagination */}
                {!loading &&
                    !error &&
                    courses.length > 0 &&
                    pagination && (
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">

                            <button
                                type="button"
                                onClick={() =>
                                    goToPreviousPage(pagination.hasPreviousPage)
                                }
                                disabled={!pagination.hasPreviousPage}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="text-sm text-gray-600">
                                Page {pagination.page} of {pagination.totalPages}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    goToNextPage(pagination.hasNextPage)
                                }
                                disabled={!pagination.hasNextPage}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>
                    )}

            </div>
        </main>
    );
}

export default CourseCatalog;