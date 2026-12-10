interface ErrorStateProps {
    message?: string;
    onRetry: () => void;
}

function ErrorState({
    message = "Something went wrong. Please try again.",
    onRetry,
}: ErrorStateProps) {
    return (
        <div className="rounded-xl border border-red-200 bg-white px-6 py-12 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                <svg
                    className="h-8 w-8 text-red-500"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.7}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 9v3m0 4h.01M10.3 3.86L1.82 18a2 2 0 001.7 3h16.96a2 2 0 001.7-3L13.7 3.86a2 2 0 00-3.4 0z"
                    />
                </svg>
            </div>

            <h3 className="text-xl font-semibold text-gray-800">
                Unable to load courses
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                {message}
            </p>

            <button
                type="button"
                onClick={onRetry}
                className="mt-6 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
            >
                Try again
            </button>
        </div>
    );
}

export default ErrorState;
