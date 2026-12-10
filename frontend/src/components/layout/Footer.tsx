import { Link } from "react-router";
import { ROUTES } from "../../constants/routes";

export default function Footer() {
    return (
        <footer className="mt-16 bg-slate-950 text-slate-300">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 py-12 sm:px-8 md:grid-cols-3">
                <div>
                    <Link
                        to={ROUTES.HOME}
                        className="text-xl font-bold text-white"
                    >
                        LearnHub
                    </Link>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-slate-400">
                        Build your skills, explore new ideas, and take the next step in
                        your learning journey.
                    </p>
                </div>

                <div>
                    <h2 className="font-semibold text-white">Explore</h2>

                    <ul className="mt-4 space-y-3 text-sm">
                        <li>
                            <Link
                                to={ROUTES.HOME}
                                className="transition hover:text-white"
                            >
                                All courses
                            </Link>
                        </li>
                    </ul>
                </div>

                <div>
                    <h2 className="font-semibold text-white">Keep learning</h2>

                    <p className="mt-4 text-sm leading-6 text-slate-400">
                        Discover courses, practice your skills, and learn at your own pace.
                    </p>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto max-w-7xl px-5 py-5 text-sm text-slate-500 sm:px-8">
                    © {new Date().getFullYear()} LearnHub. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
