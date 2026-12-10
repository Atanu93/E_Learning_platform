function AuthLoadingScreen() {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="text-center">
                {/* Loading spinner */}
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-gray-200 border-t-indigo-600" />

                <h2 className="mt-6 text-xl font-semibold text-gray-800">
                    LearnHub
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Checking your session...
                </p>
            </div>
        </main>
    );
}

export default AuthLoadingScreen;
