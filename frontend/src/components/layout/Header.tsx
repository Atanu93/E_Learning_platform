import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { ROUTES } from "../../constants/routes";
import { useAuth } from "../../context/AuthContext";

export default function Header() {
    const { user, isAuthenticated, logout } = useAuth();

    const navigate = useNavigate();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Logout request failed:", error);
        } finally {
            setIsMenuOpen(false);
            navigate(ROUTES.HOME, { replace: true });
        }
    };

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
            <nav
                aria-label="Main navigation"
                className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8"
            >
                {/* Logo */}
                <Link
                    to={ROUTES.HOME}
                    className="flex items-center gap-3"
                >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
                        L
                    </span>

                    <span>
                        <span className="block text-xl font-bold tracking-tight text-slate-900">
                            LearnHub
                        </span>
                        <span className="hidden text-xs text-slate-500 sm:block">
                            Learn something extraordinary
                        </span>
                    </span>
                </Link>

                {/* Navigation */}
                <div className="flex items-center gap-5">
                    <Link
                        to={ROUTES.HOME}
                        className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
                    >
                        Explore courses
                    </Link>

                    {isAuthenticated && user ? (
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setIsMenuOpen((previous) => !previous)
                                }
                                aria-label="Open user menu"
                                aria-expanded={isMenuOpen}
                                aria-haspopup="true"
                                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pr-3 transition hover:border-indigo-300 hover:bg-slate-50"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                                    {userInitial}
                                </span>

                                <span className="hidden max-w-32 truncate text-sm font-semibold text-slate-700 sm:block">
                                    {user.name}
                                </span>

                                <svg
                                    className={`h-4 w-4 text-slate-500 transition-transform ${isMenuOpen ? "rotate-180" : ""
                                        }`}
                                    viewBox="0 0 20 20"
                                    fill="none"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="m5 7.5 5 5 5-5"
                                        stroke="currentColor"
                                        strokeWidth="1.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </button>

                            {isMenuOpen && (
                                <div
                                    role="menu"
                                    className="absolute right-0 mt-3 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-lg"
                                >
                                    <div className="border-b border-slate-100 px-4 py-3">
                                        <p className="truncate text-sm font-semibold text-slate-900">
                                            {user.name}
                                        </p>
                                        <p className="truncate text-xs text-slate-500">
                                            {user.email}
                                        </p>
                                    </div>

                                    <Link
                                        to={ROUTES.PROFILE}
                                        role="menuitem"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="block px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600"
                                    >
                                        My Profile
                                    </Link>

                                    <Link
                                        to={ROUTES.MY_COURSES}
                                        role="menuitem"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="block px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-indigo-600"
                                    >
                                        My Courses
                                    </Link>

                                    <div className="my-1 border-t border-slate-100" />

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        className="w-full px-4 py-3 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                    >
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                to={ROUTES.LOGIN}
                                className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
                            >
                                Sign In
                            </Link>

                            <Link
                                to={ROUTES.REGISTER}
                                className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </nav>
        </header>
    );
}
