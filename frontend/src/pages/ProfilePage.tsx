import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import {
    getUserProfile,
    updateUserProfile,
    type UserProfile,
} from "../services/userService";
import { ROUTES } from "../constants/routes";

export default function ProfilePage() {
    const { user, updateUser } = useAuth();

    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
    });

    const loadProfile = useCallback(async () => {
        if (!user?.id) {
            setError("Unable to identify your account.");
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const profileData = await getUserProfile(user.id);

            setProfile(profileData);
            setFormData({
                name: profileData.name,
                email: profileData.email,
            });
        } catch (err) {
            console.error("Profile loading failed:", err);
            setError("Unable to load your profile. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        void loadProfile();
    }, [loadProfile]);

    const handleInputChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleCancel = () => {
        if (!profile) return;

        setFormData({
            name: profile.name,
            email: profile.email,
        });

        setError("");
        setSuccess("");
        setIsEditing(false);
    };

    const handleSave = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (!user?.id || !profile) return;

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();

        if (name.length < 2) {
            setError("Name must contain at least 2 characters.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        if (
            name === profile.name &&
            email === profile.email
        ) {
            setError("No changes detected.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await updateUserProfile(user.id, {
                name,
                email,
            });

            const updatedProfile = response.user;

            setProfile(updatedProfile);

            setFormData({
                name: updatedProfile.name,
                email: updatedProfile.email,
            });

            // Synchronize AuthContext and Header.
            updateUser({
                id: updatedProfile._id,
                name: updatedProfile.name,
                email: updatedProfile.email,
                role: user.role,
            });

            setIsEditing(false);
            setSuccess("Your profile has been updated successfully.");
        } catch (err: unknown) {
            console.error("Profile update failed:", err);

            const apiError = err as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setError(
                apiError.response?.data?.message ||
                "Unable to update your profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-slate-50 px-5 py-12 sm:px-8">
                <div className="mx-auto max-w-5xl animate-pulse">
                    <div className="mb-8 h-9 w-48 rounded bg-slate-200" />

                    <div className="rounded-2xl border border-slate-200 bg-white p-8">
                        <div className="flex items-center gap-5">
                            <div className="h-20 w-20 rounded-full bg-slate-200" />
                            <div className="space-y-3">
                                <div className="h-5 w-40 rounded bg-slate-200" />
                                <div className="h-4 w-56 rounded bg-slate-200" />
                            </div>
                        </div>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2">
                            <div className="h-24 rounded-xl bg-slate-100" />
                            <div className="h-24 rounded-xl bg-slate-100" />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    if (error && !profile) {
        return (
            <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-5">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <h1 className="text-xl font-bold text-slate-900">
                        Profile unavailable
                    </h1>

                    <p className="mt-3 text-sm text-slate-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => void loadProfile()}
                        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>
                </div>
            </main>
        );
    }

    if (!profile) return null;

    const userInitial =
        profile.name.charAt(0).toUpperCase() || "U";

    const averageQuizScore =
        profile.quizScores.length > 0
            ? Math.round(
                profile.quizScores.reduce(
                    (total, quiz) => total + quiz.percentage,
                    0
                ) / profile.quizScores.length
            )
            : 0;

    const accountCreated = new Date(
        profile.createdAt
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const stats = [
        {
            label: "Enrolled Courses",
            value: profile.enrolledCourses.length,
        },
        {
            label: "Quiz Attempts",
            value: profile.quizScores.length,
        },
        {
            label: "Average Quiz Score",
            value: `${averageQuizScore}%`,
        },
    ];

    return (
        <main className="min-h-screen bg-slate-50 px-5 py-10 sm:px-8">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8">
                    <p className="text-sm font-semibold text-indigo-600">
                        Account
                    </p>

                    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                        My Profile
                    </h1>

                    <p className="mt-2 text-slate-600">
                        Manage your account information and learning activity.
                    </p>
                </div>

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="h-2 bg-indigo-600" />

                    <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                        <div className="flex items-center gap-5">
                            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-3xl font-bold text-white">
                                {userInitial}
                            </div>

                            <div className="min-w-0">
                                <h2 className="truncate text-2xl font-bold text-slate-900">
                                    {profile.name}
                                </h2>

                                <p className="mt-1 truncate text-sm text-slate-500">
                                    {profile.email}
                                </p>

                                <span className="mt-3 inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700">
                                    {profile.role}
                                </span>
                            </div>
                        </div>

                        <div className="text-left sm:text-right">
                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                Member since
                            </p>

                            <p className="mt-1 font-semibold text-slate-700">
                                {accountCreated}
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 p-6 sm:p-8">
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <h3 className="text-lg font-bold text-slate-900">
                                Personal Information
                            </h3>

                            {!isEditing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setError("");
                                        setSuccess("");
                                        setIsEditing(true);
                                    }}
                                    className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                                >
                                    Edit Profile
                                </button>
                            )}
                        </div>

                        {success && (
                            <div
                                role="status"
                                className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
                            >
                                {success}
                            </div>
                        )}

                        {error && (
                            <div
                                role="alert"
                                className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                {error}
                            </div>
                        )}

                        {isEditing ? (
                            <form onSubmit={handleSave} className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-2 block text-sm font-medium text-slate-700"
                                    >
                                        Full Name
                                    </label>

                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        minLength={2}
                                        maxLength={100}
                                        disabled={saving}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-2 block text-sm font-medium text-slate-700"
                                    >
                                        Email Address
                                    </label>

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        disabled={saving}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-3 pt-2">
                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        disabled={saving}
                                        className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        Full Name
                                    </p>
                                    <p className="mt-1 font-semibold text-slate-900">
                                        {profile.name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        Email Address
                                    </p>
                                    <p className="mt-1 break-all font-semibold text-slate-900">
                                        {profile.email}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-slate-100 p-6 sm:p-8">
                        <h3 className="mb-5 text-lg font-bold text-slate-900">
                            Learning Overview
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-3">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border border-slate-200 bg-slate-50 p-5"
                                >
                                    <p className="text-sm text-slate-500">
                                        {stat.label}
                                    </p>

                                    <p className="mt-2 text-3xl font-bold text-slate-900">
                                        {stat.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Continue learning
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Explore your enrolled courses and learning progress.
                            </p>
                        </div>

                        <Link
                            to={ROUTES.MY_COURSES}
                            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                            My Courses
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    );
}
