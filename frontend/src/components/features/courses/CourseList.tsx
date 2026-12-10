import type { Course } from "../../../types";
import CourseCard from "./CourseCard";
import CourseCardSkeleton from "./CourseCardSkeleton";
import EmptyState from "../../common/EmptyState";

interface CourseListProps {
    courses: Course[];
    loading: boolean;
    onClear?: () => void;
}

function CourseList({
    courses,
    loading,
    onClear,
}: CourseListProps) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                    <CourseCardSkeleton key={index} />
                ))}
            </div>
        );
    }

    if (courses.length === 0) {
        return (
            <EmptyState onClear={onClear} />
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
            ))}
        </div>
    );
}

export default CourseList;

