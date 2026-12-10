import { Link } from "react-router";
import { ROUTES } from "../constants/routes";

export default function NotFoundPage() {
    return (
        <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                Error 404
            </p>

            <h1 className="mt-3 text-4xl font-bold text-slate-900">
                Page not found
            </h1>

            <p className="mt-3 max-w-md leading-7 text-slate-600">
                This page may have moved or the link may be incorrect.
            </p>

            <Link
                to={ROUTES.HOME}
                className="mt-7 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700"
            >
                Explore courses
            </Link>
        </main>
    );
}
