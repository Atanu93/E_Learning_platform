import type { NextFunction, Response } from "express";
import type { AuthenticatedRequest } from "../types/index.js";
import type { UserRole } from "../models/User.js";

export const authorize = (...allowedRoles: UserRole[]) => {
    return (
        req: AuthenticatedRequest,
        res: Response,
        next: NextFunction
    ): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });

            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action",
            });

            return;
        }

        next();
    };
};