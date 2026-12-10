import { randomUUID } from "node:crypto";
import { Request, Response, NextFunction } from "express";
import { Course } from "../models/Course.js";

type SortField =
    | "rating"
    | "price"
    | "duration"
    | "createdAt";

const getQueryString = (
    value: unknown
): string | undefined => {
    if (typeof value !== "string") {
        return undefined;
    }

    const trimmedValue = value.trim();

    return trimmedValue || undefined;
};

const getPositiveNumber = (
    value: unknown,
    defaultValue: number
): number => {
    const parsed = Number(value);

    if (!Number.isFinite(parsed) || parsed < 1) {
        return defaultValue;
    }

    return parsed;
};

const buildCourseFilter = (req: Request) => {
    const filter: Record<string, unknown> = {};

    const q = getQueryString(req.query.q);
    const category = getQueryString(req.query.category);
    const level = getQueryString(req.query.level);

    const minPriceValue = getQueryString(req.query.minPrice);
    const maxPriceValue = getQueryString(req.query.maxPrice);
    const minRatingValue = getQueryString(req.query.minRating);

    /*
     * Keyword search
     */
    if (q) {
        filter.$text = {
            $search: q,
        };
    }

    /*
     * Category filter
     */
    if (category) {
        filter.category = category;
    }

    /*
     * Level filter
     */
    if (
        level &&
        ["beginner", "intermediate", "advanced"].includes(level)
    ) {
        filter.level = level;
    }

    /*
     * Price range filter
     */
    const minPrice = minPriceValue
        ? Number(minPriceValue)
        : undefined;

    const maxPrice = maxPriceValue
        ? Number(maxPriceValue)
        : undefined;

    if (
        minPrice !== undefined &&
        Number.isFinite(minPrice) &&
        minPrice >= 0
    ) {
        filter.price = {
            ...(typeof filter.price === "object" && filter.price !== null
                ? filter.price
                : {}),
            $gte: minPrice,
        };
    }

    if (
        maxPrice !== undefined &&
        Number.isFinite(maxPrice) &&
        maxPrice >= 0
    ) {
        filter.price = {
            ...(typeof filter.price === "object" && filter.price !== null
                ? filter.price
                : {}),
            $lte: maxPrice,
        };
    }

    /*
     * Minimum rating filter
     */
    const minRating = minRatingValue
        ? Number(minRatingValue)
        : undefined;

    if (
        minRating !== undefined &&
        Number.isFinite(minRating) &&
        minRating >= 0 &&
        minRating <= 5
    ) {
        filter.rating = {
            $gte: minRating,
        };
    }

    return filter;
};

const getPagination = (req: Request) => {
    const page = getPositiveNumber(req.query.page, 1);
    const requestedLimit = getPositiveNumber(req.query.limit, 10);

    const limit = Math.min(requestedLimit, 50);
    const skip = (page - 1) * limit;

    return {
        page,
        limit,
        skip,
    };
};


const getSort = (req: Request) => {
    const sortBy = getQueryString(req.query.sortBy) as
        | SortField
        | undefined;

    const sortOrder = getQueryString(req.query.sortOrder);

    const direction: 1 | -1 =
        sortOrder === "asc" ? 1 : -1;

    const allowedSortFields: SortField[] = [
        "rating",
        "price",
        "duration",
        "createdAt",
    ];

    if (sortBy && allowedSortFields.includes(sortBy)) {
        return {
            [sortBy]: direction,
        };
    }

    // Default sorting: highest rated courses first.
    return {
        rating: -1 as const,
    };
};


export const getCourses = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const filter = buildCourseFilter(req);
        const { page, limit, skip } = getPagination(req);
        const sort = getSort(req);

        const [courses, totalCourses] = await Promise.all([
            Course.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            Course.countDocuments(filter),
        ]);

        const totalPages = Math.ceil(totalCourses / limit);

        res.status(200).json({
            success: true,
            count: courses.length,
            totalCourses,
            pagination: {
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
            courses,
        });
    } catch (error) {
        next(error);
    }
};

export const getCourseById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;

        const course = await Course.findById(id).lean();

        if (!course) {
            res.status(404).json({
                success: false,
                message: "Course not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            course,
        });
    } catch (error) {
        next(error);
    }
};

export const searchCourses = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const q = getQueryString(req.query.q);

        if (!q) {
            res.status(400).json({
                success: false,
                message: "Search query 'q' is required",
            });
            return;
        }

        const filter = buildCourseFilter(req);
        const { page, limit, skip } = getPagination(req);
        const sort = getSort(req);

        const [courses, totalCourses] = await Promise.all([
            Course.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .lean(),

            Course.countDocuments(filter),
        ]);

        const totalPages = Math.ceil(totalCourses / limit);

        res.status(200).json({
            success: true,
            query: q,
            count: courses.length,
            totalCourses,
            pagination: {
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage: page > 1,
            },
            courses,
        });
    } catch (error) {
        next(error);
    }
};

export const createCourse = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const {
            title,
            description,
            category,
            instructor,
            duration,
            level,
            price,
            students,
            rating,
            image,
            modules,
            tags,
        } = req.body;

        /*
         * Basic request validation.
         */
        if (
            !title ||
            !description ||
            !category ||
            !instructor ||
            duration === undefined ||
            !level ||
            price === undefined ||
            !image
        ) {
            res.status(400).json({
                success: false,
                message:
                    "title, description, category, instructor, duration, level, price and image are required",
            });

            return;
        }

        /*
         * Build the course document.
         *
         * _id is generated by the server.
         */
        const course = await Course.create({
            _id: `course_${randomUUID()}`,
            title,
            description,
            category,
            instructor,
            duration,
            level,
            price,
            students: students ?? 0,
            rating: rating ?? 0,
            image,
            modules: modules ?? [],
            tags: tags ?? [],
        });

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            course,
        });
    } catch (error) {
        next(error);
    }
};

export const updateCourse = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;

        const allowedFields = [
            "title",
            "description",
            "category",
            "instructor",
            "duration",
            "level",
            "price",
            "students",
            "rating",
            "image",
            "modules",
            "tags",
        ] as const;

        const updateData: Record<string, unknown> = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            res.status(400).json({
                success: false,
                message: "At least one valid field is required for update",
            });

            return;
        }

        const updatedCourse = await Course.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                returnDocument: "after",
                runValidators: true,
            }
        ).lean();

        if (!updatedCourse) {
            res.status(404).json({
                success: false,
                message: "Course not found",
            });

            return;
        }

        res.status(200).json({
            success: true,
            message: "Course updated successfully",
            course: updatedCourse,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteCourse = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;

        const deletedCourse = await Course.findByIdAndDelete(id).lean();

        if (!deletedCourse) {
            res.status(404).json({
                success: false,
                message: "Course not found",
            });

            return;
        }

        res.status(200).json({
            success: true,
            message: "Course deleted successfully",
            course: deletedCourse,
        });
    } catch (error) {
        next(error);
    }
};

export const getCourseModules = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const { id } = req.params;

        const course = await Course.findById(id)
            .select("modules")
            .lean();

        if (!course) {
            res.status(404).json({
                success: false,
                message: "Course not found",
            });

            return;
        }

        res.status(200).json({
            success: true,
            courseId: id,
            count: course.modules.length,
            modules: course.modules,
        });
    } catch (error) {
        next(error);
    }
};