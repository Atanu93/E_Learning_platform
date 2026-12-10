import type {
    CourseLevel,
    CourseSortBy,
    CourseSortOrder,
} from "../../../types";

interface CourseFiltersProps {
    category: string;
    level: CourseLevel | "";
    minPrice: string;
    maxPrice: string;
    minRating: string;
    sortBy: CourseSortBy;
    sortOrder: CourseSortOrder;

    onCategoryChange: (value: string) => void;
    onLevelChange: (value: CourseLevel | "") => void;
    onMinPriceChange: (value: string) => void;
    onMaxPriceChange: (value: string) => void;
    onMinRatingChange: (value: string) => void;
    onSortChange: (sortBy: CourseSortBy, sortOrder: CourseSortOrder) => void;
    onClear: () => void;
}

function CourseFilters({
    category,
    level,
    minPrice,
    maxPrice,
    minRating,
    sortBy,
    sortOrder,
    onCategoryChange,
    onLevelChange,
    onMinPriceChange,
    onMaxPriceChange,
    onMinRatingChange,
    onSortChange,
    onClear,
}: CourseFiltersProps) {
    const handleSortChange = (value: string) => {
        const [nextSortBy, nextSortOrder] = value.split(":") as [
            CourseSortBy,
            CourseSortOrder
        ];

        onSortChange(nextSortBy, nextSortOrder);
    };

    return (
        <>
            <div>
                <label
                    htmlFor="course-category"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Category
                </label>

                <input
                    id="course-category"
                    type="text"
                    value={category}
                    onChange={(event) => onCategoryChange(event.target.value)}
                    placeholder="e.g. Web Development"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
            </div>

            <div>
                <label
                    htmlFor="course-level"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Difficulty level
                </label>

                <select
                    id="course-level"
                    value={level}
                    onChange={(event) =>
                        onLevelChange(event.target.value as CourseLevel | "")
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                    <option value="">All levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                </select>
            </div>

            <div>
                <label
                    htmlFor="min-price"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Minimum price ($)
                </label>

                <input
                    id="min-price"
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) => onMinPriceChange(event.target.value)}
                    placeholder="Any"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
            </div>

            <div>
                <label
                    htmlFor="max-price"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Maximum price ($)
                </label>

                <input
                    id="max-price"
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) => onMaxPriceChange(event.target.value)}
                    placeholder="Any"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
            </div>

            <div>
                <label
                    htmlFor="min-rating"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Minimum rating
                </label>

                <select
                    id="min-rating"
                    value={minRating}
                    onChange={(event) => onMinRatingChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                    <option value="">Any rating</option>
                    <option value="3">3+ stars</option>
                    <option value="4">4+ stars</option>
                    <option value="4.5">4.5+ stars</option>
                </select>
            </div>

            <div>
                <label
                    htmlFor="course-sort"
                    className="mb-2 block text-sm font-medium text-slate-700"
                >
                    Sort courses
                </label>

                <select
                    id="course-sort"
                    value={`${sortBy}:${sortOrder}`}
                    onChange={(event) => handleSortChange(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                    <option value="createdAt:desc">Newest</option>
                    <option value="price:asc">Price: Low to High</option>
                    <option value="price:desc">Price: High to Low</option>
                    <option value="rating:desc">Highest Rated</option>
                </select>
            </div>

            <div className="col-span-full mt-4 flex justify-end">
                <button
                    type="button"
                    onClick={onClear}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                    Clear filters
                </button>
            </div>
        </>
    );
}

export default CourseFilters;
