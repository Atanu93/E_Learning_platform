import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";

import { User } from "../models/User.js";
import { Course } from "../models/Course.js";
import { RefreshToken } from "../models/RefreshToken.js";

import { env } from "../config/environment.js";

import { generateAccessToken } from "../utils/jwt.js";

import {
    generateRefreshToken,
    hashRefreshToken,
} from "../utils/refreshToken.js";

import type { AuthenticatedRequest } from "../types/index.js";

const getRefreshTokenCookieOptions = () => ({
    httpOnly: true,

    secure:
        env.NODE_ENV === "production",

    sameSite:
        env.NODE_ENV === "production"
            ? ("none" as const)
            : ("lax" as const),

    path: "/api/users",

    maxAge:
        env.REFRESH_TOKEN_DAYS *
        24 *
        60 *
        60 *
        1000,
});

const getRefreshTokenClearCookieOptions = () => ({
    httpOnly: true,

    secure:
        env.NODE_ENV === "production",

    sameSite:
        env.NODE_ENV === "production"
            ? ("none" as const)
            : ("lax" as const),

    path: "/api/users",
});

/**
 * Express params are typed as string | string[].
 * Convert only a normal, single route parameter to a string.
 */
const getRouteParam = (
    value: string | string[] | undefined
): string | null => {
    if (typeof value === "string" && value.trim()) {
        return value.trim();
    }

    if (Array.isArray(value) && value.length === 1) {
        const param = value[0]?.trim();
        return param ? param : null;
    }

    return null;
};

const isValidEmail = (email: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const createAndStoreRefreshToken = async (
    userId: string
): Promise<string> => {
    const rawRefreshToken =
        generateRefreshToken();

    const tokenHash =
        hashRefreshToken(rawRefreshToken);

    const expiresAt = new Date(
        Date.now() +
        env.REFRESH_TOKEN_DAYS *
        24 *
        60 *
        60 *
        1000
    );

    await RefreshToken.create({
        _id: `refresh_${randomUUID()}`,
        userId,
        tokenHash,
        expiresAt,
    });

    return rawRefreshToken;
};

export const registerUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const {
        name,
        email,
        password,
    } = req.body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        res.status(400).json({
            success: false,
            message:
                "Name, email and password are required",
        });
        return;
    }

    const trimmedName = name.trim();
    const normalizedEmail =
        email.trim().toLowerCase();

    if (
        trimmedName.length < 2 ||
        trimmedName.length > 100
    ) {
        res.status(400).json({
            success: false,
            message: "Name must be between 2 and 100 characters",
        });
        return;
    }

    if (!isValidEmail(normalizedEmail)) {
        res.status(400).json({
            success: false,
            message: "A valid email is required",
        });
        return;
    }

    if (password.length < 8) {
        res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters",
        });
        return;
    }

    const existingUser =
        await User.findOne({
            email: normalizedEmail,
        });

    if (existingUser) {
        res.status(409).json({
            success: false,
            message: "Email already registered",
        });
        return;
    }

    const passwordHash =
        await bcrypt.hash(password, 12);

    const user = await User.create({
        _id: `user_${randomUUID()}`,

        name: trimmedName,

        email: normalizedEmail,

        password: passwordHash,

        role: "student",

        enrolledCourses: [],

        quizScores: [],
    });

    res.status(201).json({
        success: true,

        message:
            "User registered successfully",

        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
};

export const loginUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const {
        email,
        password,
    } = req.body;

    if (
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        res.status(400).json({
            success: false,
            message:
                "Email and password are required",
        });
        return;
    }

    const normalizedEmail =
        email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
        res.status(400).json({
            success: false,
            message: "A valid email is required",
        });
        return;
    }

    const user =
        await User.findOne({
            email: normalizedEmail,
        });

    if (!user) {
        res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
        return;
    }

    const passwordMatches =
        await bcrypt.compare(
            password,
            user.password
        );

    if (!passwordMatches) {
        res.status(401).json({
            success: false,
            message: "Invalid email or password",
        });
        return;
    }

    const accessToken =
        generateAccessToken(
            user._id,
            user.role
        );

    const refreshToken =
        await createAndStoreRefreshToken(
            user._id
        );

    res.cookie(
        "refreshToken",
        refreshToken,
        getRefreshTokenCookieOptions()
    );

    res.status(200).json({
        success: true,

        message: "Login successful",

        accessToken,

        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    });
};

export const refreshAccessToken =
    async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const rawRefreshToken =
            req.cookies?.refreshToken;

        if (typeof rawRefreshToken !== "string" || !rawRefreshToken) {
            res.status(401).json({
                success: false,
                message: "Refresh token required",
            });
            return;
        }

        const tokenHash =
            hashRefreshToken(
                rawRefreshToken
            );

        const now = new Date();

        const storedToken =
            await RefreshToken.findOneAndUpdate(
                {
                    tokenHash,
                    revokedAt: null,
                    expiresAt: { $gt: now },
                },
                {
                    $set: {
                        revokedAt: now,
                    },
                },
                {
                    returnDocument: "after",
                }
            );

        if (!storedToken) {
            res.status(401).json({
                success: false,
                message: "Invalid refresh token",
            });
            return;
        }

        const user =
            await User.findById(
                storedToken.userId
            );

        if (!user) {
            res.status(401).json({
                success: false,
                message: "User not found",
            });
            return;
        }

        const newRefreshToken =
            await createAndStoreRefreshToken(
                user._id
            );

        res.cookie(
            "refreshToken",
            newRefreshToken,
            getRefreshTokenCookieOptions()
        );

        const newAccessToken =
            generateAccessToken(
                user._id,
                user.role
            );

        res.status(200).json({
            success: true,

            message:
                "Access token refreshed successfully",

            accessToken:
                newAccessToken,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    };

export const logoutUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const rawRefreshToken =
        req.cookies?.refreshToken;

    if (
        typeof rawRefreshToken === "string" &&
        rawRefreshToken
    ) {
        const tokenHash =
            hashRefreshToken(
                rawRefreshToken
            );

        await RefreshToken.findOneAndUpdate(
            {
                tokenHash,
                revokedAt: null,
            },
            {
                $set: {
                    revokedAt: new Date(),
                },
            }
        );
    }

    res.clearCookie(
        "refreshToken",
        getRefreshTokenClearCookieOptions()
    );

    res.status(200).json({
        success: true,
        message: "Logout successful",
    });
};

export const getUserProfile = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const id = getRouteParam(req.params.id);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!id) {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }

    // A user can view only their own profile.
    if (req.user.id !== id) {
        res.status(403).json({
            success: false,
            message:
                "You can only view your own profile",
        });
        return;
    }

    const user = await User.findById(id)
        .select("-password")
        .lean();

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        user,
    });
};

export const updateUserProfile = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const id = getRouteParam(req.params.id);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!id) {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }

    // A user can update only their own profile.
    if (req.user.id !== id) {
        res.status(403).json({
            success: false,
            message: "You can only update your own profile",
        });
        return;
    }

    const {
        name,
        email,
        password,
    } = req.body;

    const passwordIsBeingChanged =
        password !== undefined;

    const updateData: {
        name?: string;
        email?: string;
        password?: string;
    } = {};

    // Validate and prepare name.
    if (name !== undefined) {
        if (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 100
        ) {
            res.status(400).json({
                success: false,
                message: "Name must be between 2 and 100 characters",
            });
            return;
        }

        updateData.name = name.trim();
    }

    // Validate and prepare email.
    if (email !== undefined) {
        if (
            typeof email !== "string" ||
            !isValidEmail(email.trim().toLowerCase())
        ) {
            res.status(400).json({
                success: false,
                message: "A valid email is required",
            });
            return;
        }

        updateData.email = email
            .trim()
            .toLowerCase();
    }

    // Validate and hash password.
    if (password !== undefined) {
        if (
            typeof password !== "string" ||
            password.length < 8
        ) {
            res.status(400).json({
                success: false,
                message:
                    "Password must be at least 8 characters",
            });
            return;
        }

        updateData.password =
            await bcrypt.hash(password, 12);
    }

    // Don't allow an empty update request.
    if (Object.keys(updateData).length === 0) {
        res.status(400).json({
            success: false,
            message:
                "Provide at least one field to update",
        });
        return;
    }

    // Check whether the new email belongs to another user.
    if (updateData.email) {
        const existingUser =
            await User.findOne({
                email: updateData.email,
                _id: { $ne: id },
            });

        if (existingUser) {
            res.status(409).json({
                success: false,
                message: "Email already in use",
            });
            return;
        }
    }

    const updatedUser =
        await User.findByIdAndUpdate(
            id,
            {
                $set: updateData,
            },
            {
                returnDocument: "after",
                runValidators: true,
            }
        )
            .select("-password")
            .lean();

    if (!updatedUser) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    if (passwordIsBeingChanged) {
        await RefreshToken.updateMany(
            {
                userId: id,
                revokedAt: null,
            },
            {
                $set: {
                    revokedAt: new Date(),
                },
            }
        );

        res.clearCookie(
            "refreshToken",
            getRefreshTokenClearCookieOptions()
        );
    }

    res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser,
    });
};

export const enrollInCourse = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const id = getRouteParam(req.params.id);
    const courseId = getRouteParam(req.params.courseId);

    if (!id || !courseId) {
        res.status(400).json({
            success: false,
            message: "Invalid user or course ID",
        });
        return;
    }

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    // A user can enroll only themselves.
    if (req.user.id !== id) {
        res.status(403).json({
            success: false,
            message:
                "You can only enroll yourself in a course",
        });
        return;
    }

    const user = await User.findById(id);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404).json({
            success: false,
            message: "Course not found",
        });
        return;
    }

    // Atomically add the course without allowing duplicate enrollment.
    const enrollmentResult = await User.updateOne(
        {
            _id: id,
            enrolledCourses: { $ne: courseId },
        },
        {
            $addToSet: {
                enrolledCourses: courseId,
            },
        }
    );

    if (enrollmentResult.modifiedCount === 0) {
        res.status(409).json({
            success: false,
            message: "User is already enrolled in this course",
        });
        return;
    }

    // Increment only after the enrollment was newly added.
    const courseUpdateResult = await Course.updateOne(
        { _id: courseId },
        { $inc: { students: 1 } }
    );

    if (courseUpdateResult.modifiedCount === 0) {
        await User.updateOne(
            { _id: id },
            { $pull: { enrolledCourses: courseId } }
        );

        res.status(404).json({
            success: false,
            message: "Course not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        message: "Successfully enrolled in course",
        enrollment: {
            userId: user._id,
            courseId: course._id,
        },
    });
};

export const getEnrolledCourses = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const id = getRouteParam(req.params.id);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!id) {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }

    // A user can view only their own enrolled courses.
    if (req.user.id !== id) {
        res.status(403).json({
            success: false,
            message:
                "You can only view your own enrolled courses",
        });
        return;
    }

    const user = await User.findById(id)
        .select("enrolledCourses")
        .lean();

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    // No enrolled courses.
    if (user.enrolledCourses.length === 0) {
        res.status(200).json({
            success: true,
            userId: id,
            count: 0,
            courses: [],
        });
        return;
    }

    // Get the actual course documents.
    const courses = await Course.find({
        _id: {
            $in: user.enrolledCourses,
        },
    }).lean();

    // Preserve the same order as enrolledCourses.
    const courseMap = new Map(
        courses.map((course) => [
            course._id,
            course,
        ])
    );

    const orderedCourses =
        user.enrolledCourses
            .map((courseId) =>
                courseMap.get(courseId)
            )
            .filter(
                (
                    course
                ): course is (typeof courses)[number] =>
                    course !== undefined
            );

    res.status(200).json({
        success: true,
        userId: id,
        count: orderedCourses.length,
        courses: orderedCourses,
    });
};

export const getUserQuizScores = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const userId = getRouteParam(req.params.userId);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!userId) {
        res.status(400).json({
            success: false,
            message: "Invalid user ID",
        });
        return;
    }

    // A user can view only their own quiz scores.
    if (req.user.id !== userId) {
        res.status(403).json({
            success: false,
            message:
                "You can only view your own quiz scores",
        });
        return;
    }

    const user = await User.findById(userId)
        .select("quizScores")
        .lean();

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    res.status(200).json({
        success: true,
        userId: user._id,
        count: user.quizScores.length,
        quizScores: user.quizScores,
    });
};

/**
 * Get learning progress for an enrolled course.
 */
export const getCourseProgress = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const userId = getRouteParam(req.params.userId);
    const courseId = getRouteParam(req.params.courseId);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!userId || !courseId) {
        res.status(400).json({
            success: false,
            message: "Invalid user or course ID",
        });
        return;
    }

    if (req.user.id !== userId) {
        res.status(403).json({
            success: false,
            message: "You can only view your own learning progress",
        });
        return;
    }

    const user = await User.findById(userId);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    if (!user.enrolledCourses.includes(courseId)) {
        res.status(403).json({
            success: false,
            message: "You are not enrolled in this course",
        });
        return;
    }

    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404).json({
            success: false,
            message: "Course not found",
        });
        return;
    }

    const totalLessons = course.modules.reduce(
        (total, module) => total + module.lessons.length,
        0
    );

    const progress = user.courseProgress?.find(
        (item) => item.courseId === courseId
    );

    const lessonIds = new Set(
        course.modules.flatMap((module) =>
            module.lessons.map((lesson) => lesson.id)
        )
    );

    const completedLessons = [
        ...new Set(progress?.completedLessons ?? []),
    ].filter((lessonId) => lessonIds.has(lessonId));

    const completedCount = completedLessons.length;

    const progressPercentage =
        totalLessons === 0
            ? 0
            : Math.min(
                100,
                Math.round(
                    (completedCount / totalLessons) * 100
                )
            );

    res.status(200).json({
        success: true,
        courseId,
        totalLessons,
        completedCount,
        completedLessons,
        lastAccessedLessonId:
            progress?.lastAccessedLessonId ?? null,
        progressPercentage,
        isCompleted:
            totalLessons > 0 &&
            completedCount === totalLessons,
    });
};

/**
 * Mark a lesson as completed.
 */
export const completeCourseLesson = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const userId = getRouteParam(req.params.userId);
    const courseId = getRouteParam(req.params.courseId);
    const lessonId = getRouteParam(req.params.lessonId);

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!userId || !courseId || !lessonId) {
        res.status(400).json({
            success: false,
            message: "Invalid user, course or lesson ID",
        });
        return;
    }

    if (req.user.id !== userId) {
        res.status(403).json({
            success: false,
            message: "You can only update your own learning progress",
        });
        return;
    }

    const user = await User.findById(userId);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    if (!user.enrolledCourses.includes(courseId)) {
        res.status(403).json({
            success: false,
            message: "You are not enrolled in this course",
        });
        return;
    }

    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404).json({
            success: false,
            message: "Course not found",
        });
        return;
    }

    const lessonExists = course.modules.some((module) =>
        module.lessons.some((lesson) => lesson.id === lessonId)
    );

    if (!lessonExists) {
        res.status(404).json({
            success: false,
            message: "Lesson not found in this course",
        });
        return;
    }

    // Find existing progress for this course.
    let progress = user.courseProgress.find(
        (item) => item.courseId === courseId
    );

    const alreadyCompleted =
        progress?.completedLessons.includes(lessonId) ?? false;

    const now = new Date();

    if (!progress) {
        // Create progress when this is the first completed lesson.
        user.courseProgress.push({
            courseId,
            completedLessons: [lessonId],
            lastAccessedLessonId: lessonId,
            updatedAt: now,
        });
    } else {
        // Avoid duplicate lesson completion.
        if (!alreadyCompleted) {
            progress.completedLessons.push(lessonId);
        }

        progress.lastAccessedLessonId = lessonId;
        progress.updatedAt = now;
    }

    // Save the modified Mongoose document.
    await user.save();

    progress = user.courseProgress.find(
        (item) => item.courseId === courseId
    );

    const validLessonIds = new Set(
        course.modules.flatMap((module) =>
            module.lessons.map((lesson) => lesson.id)
        )
    );

    const completedLessons = [
        ...new Set(progress?.completedLessons ?? []),
    ].filter((id) => validLessonIds.has(id));

    const totalLessons = course.modules.reduce(
        (total, module) => total + module.lessons.length,
        0
    );

    const completedCount = completedLessons.length;

    const progressPercentage =
        totalLessons === 0
            ? 0
            : Math.min(
                100,
                Math.round(
                    (completedCount / totalLessons) * 100
                )
            );

    res.status(200).json({
        success: true,
        message: alreadyCompleted
            ? "Lesson was already completed"
            : "Lesson completed successfully",
        courseId,
        lessonId,
        completedLessons,
        completedCount,
        totalLessons,
        progressPercentage,
        isCompleted:
            totalLessons > 0 &&
            completedCount === totalLessons,
    });
};

/**
 * Update the last accessed lesson.
 */
export const updateLastAccessedLesson = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    const userId = getRouteParam(req.params.userId);
    const courseId = getRouteParam(req.params.courseId);

    const lessonId =
        typeof req.body?.lessonId === "string"
            ? req.body.lessonId.trim()
            : "";

    if (!req.user) {
        res.status(401).json({
            success: false,
            message: "Authentication required",
        });
        return;
    }

    if (!userId || !courseId) {
        res.status(400).json({
            success: false,
            message: "Invalid user or course ID",
        });
        return;
    }

    if (req.user.id !== userId) {
        res.status(403).json({
            success: false,
            message: "You can only update your own learning progress",
        });
        return;
    }

    if (!lessonId) {
        res.status(400).json({
            success: false,
            message: "A valid lessonId is required",
        });
        return;
    }

    const user = await User.findById(userId);

    if (!user) {
        res.status(404).json({
            success: false,
            message: "User not found",
        });
        return;
    }

    if (!user.enrolledCourses.includes(courseId)) {
        res.status(403).json({
            success: false,
            message: "You are not enrolled in this course",
        });
        return;
    }

    const course = await Course.findById(courseId);

    if (!course) {
        res.status(404).json({
            success: false,
            message: "Course not found",
        });
        return;
    }

    const lessonExists = course.modules.some((module) =>
        module.lessons.some((lesson) => lesson.id === lessonId)
    );

    if (!lessonExists) {
        res.status(404).json({
            success: false,
            message: "Lesson not found in this course",
        });
        return;
    }

    const now = new Date();

    let progress = user.courseProgress.find(
        (item) => item.courseId === courseId
    );

    if (!progress) {
        user.courseProgress.push({
            courseId,
            completedLessons: [],
            lastAccessedLessonId: lessonId,
            updatedAt: now,
        });
    } else {
        progress.lastAccessedLessonId = lessonId;
        progress.updatedAt = now;
    }

    await user.save();

    res.status(200).json({
        success: true,
        message: "Last accessed lesson updated successfully",
        courseId,
        lastAccessedLessonId: lessonId,
    });
};

