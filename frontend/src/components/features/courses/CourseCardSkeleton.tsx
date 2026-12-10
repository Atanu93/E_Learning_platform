function CourseCardSkeleton() {
    return (
        <div className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Course image placeholder */}
            <div className="aspect-video bg-gray-200" />

            <div className="space-y-4 p-5">
                {/* Category and level */}
                <div className="flex justify-between gap-3">
                    <div className="h-5 w-24 rounded bg-gray-200" />
                    <div className="h-5 w-20 rounded bg-gray-200" />
                </div>

                {/* Course title */}
                <div className="h-6 w-3/4 rounded bg-gray-200" />

                {/* Description */}
                <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-gray-200" />
                    <div className="h-4 w-5/6 rounded bg-gray-200" />
                </div>

                {/* Course information */}
                <div className="flex justify-between gap-3">
                    <div className="h-4 w-20 rounded bg-gray-200" />
                    <div className="h-4 w-16 rounded bg-gray-200" />
                </div>

                {/* Price and button */}
                <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                    <div className="h-6 w-16 rounded bg-gray-200" />
                    <div className="h-9 w-28 rounded-lg bg-gray-200" />
                </div>
            </div>
        </div>
    );
}

export default CourseCardSkeleton;
