import { ErrorRequestHandler } from "express";
import mongoose from "mongoose";

export const errorHandler: ErrorRequestHandler = (
    error,
    _req,
    res,
    _next
) => {
    console.error(error);

    /**
     * MongoDB duplicate key error
     */
    if (
        error instanceof mongoose.mongo.MongoServerError &&
        error.code === 11000
    ) {
        res.status(409).json({
            success: false,
            message: "A resource with the same unique value already exists",
        });

        return;
    }

    /**
     * Mongoose validation error
     */
    if (error instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(error.errors).map((validationError) => ({
                field: validationError.path,
                message: validationError.message,
            })),
        });

        return;
    }

    res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};