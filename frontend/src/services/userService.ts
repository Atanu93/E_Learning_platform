import { api } from "./api";
import type { Course } from "../types";

export interface QuizScore {
    quizId: string;
    courseId: string;
    score: number;
    totalPoints: number;
    percentage: number;
    completedAt: string;
    attempts: number;
}

export interface UserProfile {
    _id: string;
    name: string;
    email: string;
    role: "student" | "instructor" | "admin";
    enrolledCourses: string[];
    quizScores: QuizScore[];
    createdAt: string;
    updatedAt: string;
}

interface UserProfileResponse {
    success: boolean;
    user: UserProfile;
}

export const getUserProfile = async (
    userId: string
): Promise<UserProfile> => {
    const response = await api.get<UserProfileResponse>(
        `/users/${encodeURIComponent(userId)}`
    );

    return response.data.user;
};


export interface UpdateProfilePayload {
    name: string;
    email: string;
}

interface UpdateProfileResponse {
    success: boolean;
    message: string;
    user: UserProfile;
}

export const updateUserProfile = async (
    userId: string,
    profileData: UpdateProfilePayload
): Promise<UpdateProfileResponse> => {
    const response = await api.put<UpdateProfileResponse>(
        `/users/${encodeURIComponent(userId)}`,
        profileData
    );

    return response.data;
};

interface EnrolledCoursesResponse {
    success: boolean;
    userId: string;
    count: number;
    courses: Course[];
}

export const getEnrolledCourses = async (
    userId: string
): Promise<Course[]> => {
    const response = await api.get<EnrolledCoursesResponse>(
        `/users/${encodeURIComponent(userId)}/enrolled`
    );

    return response.data.courses;
};

export interface EnrollCourseResponse {
    success: boolean;
    message: string;
    enrollment?: {
        courseId: string;
    };
}

export const enrollInCourse = async (
    userId: string,
    courseId: string
): Promise<EnrollCourseResponse> => {
    const response = await api.post<EnrollCourseResponse>(
        `/users/${encodeURIComponent(userId)}/enroll/${encodeURIComponent(courseId)}`
    );

    return response.data;
};



/**
 * Learning progress response.
 */
export interface CourseProgress {
    success: boolean;
    courseId: string;
    totalLessons: number;
    completedCount: number;
    completedLessons: string[];
    lastAccessedLessonId: string | null;
    progressPercentage: number;
    isCompleted: boolean;
}

/**
 * Lesson completion response.
 */
export interface LessonCompletionResponse {
    success: boolean;
    message: string;
    courseId: string;
    lessonId: string;
    completedLessons: string[];
    completedCount: number;
    totalLessons: number;
    progressPercentage: number;
    isCompleted: boolean;
}

/**
 * Get learning progress for an enrolled course.
 */
export const getCourseProgress = async (
    userId: string,
    courseId: string
): Promise<CourseProgress> => {
    const response = await api.get<CourseProgress>(
        `/users/${encodeURIComponent(userId)}/progress/${encodeURIComponent(courseId)}`
    );

    return response.data;
};

/**
 * Mark a lesson as completed.
 */
export const completeCourseLesson = async (
    userId: string,
    courseId: string,
    lessonId: string
): Promise<LessonCompletionResponse> => {
    const response = await api.put<LessonCompletionResponse>(
        `/users/${encodeURIComponent(userId)}/progress/${encodeURIComponent(courseId)}/lesson/${encodeURIComponent(lessonId)}`
    );

    return response.data;
};

/**
 * Update the last accessed lesson.
 */
export const updateLastAccessedLesson = async (
    userId: string,
    courseId: string,
    lessonId: string
): Promise<{ success: boolean; message: string; courseId: string; lastAccessedLessonId: string }> => {
    const response = await api.put(
        `/users/${encodeURIComponent(userId)}/progress/${encodeURIComponent(courseId)}/last-accessed`,
        { lessonId }
    );

    return response.data;
};
