import { api } from "./api";

import type {
    ApiResponse,
    Course,
    CourseFilters,
    CourseModule,
    CoursesListResponse,
} from "../types";

type ApiObject = Record<string, unknown>;

const isObject = (value: unknown): value is ApiObject => {
    return typeof value === "object" && value !== null;
};

const isCourse = (value: unknown): value is Course => {
    return (
        isObject(value) &&
        typeof value._id === "string" &&
        typeof value.title === "string"
    );
};

// Handles course responses wrapped in "course" or "data".
const extractCourse = (payload: unknown): Course => {
    if (isCourse(payload)) {
        return payload;
    }

    if (isObject(payload)) {
        if ("course" in payload) {
            return extractCourse(payload.course);
        }

        if ("data" in payload) {
            return extractCourse(payload.data);
        }
    }

    throw new Error("The course details API returned an unexpected response.");
};

// Handles the course list returned directly or inside a response wrapper.
const extractCourses = (payload: unknown): Course[] => {
    if (Array.isArray(payload) && payload.every(isCourse)) {
        return payload;
    }

    if (isObject(payload)) {
        if ("courses" in payload) {
            return extractCourses(payload.courses);
        }

        if ("data" in payload) {
            return extractCourses(payload.data);
        }
    }

    throw new Error("The courses API returned an unexpected response.");
};

const extractModules = (payload: unknown): CourseModule[] => {
    if (Array.isArray(payload)) {
        return payload as CourseModule[];
    }

    if (isObject(payload)) {
        if ("modules" in payload) {
            return extractModules(payload.modules);
        }

        if ("course" in payload) {
            return extractModules(payload.course);
        }

        if ("data" in payload) {
            return extractModules(payload.data);
        }
    }

    throw new Error("The course modules API returned an unexpected response.");
};

// Get the paginated course list and its metadata.
export const getCourses = async (
    filters: CourseFilters = {}
): Promise<CoursesListResponse> => {
    const response = await api.get<CoursesListResponse>("/courses", {
        params: filters,
    });

    return response.data;
};

// Search courses by keyword.
export const searchCourses = async (
    query: string
): Promise<ApiResponse<Course[]>> => {
    const response = await api.get<unknown>("/courses/search", {
        params: { q: query },
    });

    const courses = extractCourses(response.data);

    return {
        success:
            isObject(response.data) && typeof response.data.success === "boolean"
                ? response.data.success
                : true,
        data: courses,
    };
};

// Get one course for the Course Details page.
export const getCourseById = async (
    id: string
): Promise<Course> => {
    const response = await api.get<unknown>(
        `/courses/${encodeURIComponent(id)}`
    );

    return extractCourse(response.data);
};

// Get the modules belonging to a course.
export const getCourseModules = async (
    id: string
): Promise<ApiResponse<CourseModule[]>> => {
    const response = await api.get<unknown>(
        `/courses/${encodeURIComponent(id)}/modules`
    );

    const modules = extractModules(response.data);

    return {
        success:
            isObject(response.data) && typeof response.data.success === "boolean"
                ? response.data.success
                : true,
        data: modules,
    };
};
