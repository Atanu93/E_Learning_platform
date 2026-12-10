interface EmptyStateProps {
    title?: string;
    message?: string;
    onClear?: () => void;
}

function EmptyState({
    title = "No courses found",
    message = "Try changing your search or filters to find courses.",
    onClear,
}: EmptyStateProps) {
    return (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
                <svg
                    className="h-8 w-8 text-blue-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-4.5-4.5m2-5.5a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0z"
                    />
                </svg>
            </div>

            <h3 className="text-xl font-semibold text-gray-800">
                {title}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                {message}
            </p>

            {onClear && (
                <button
                    type="button"
                    onClick={onClear}
                    className="mt-6 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                    Clear filters
                </button>
            )}
        </div>
    );
}

export default EmptyState;
