import type { NextFunction, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { env } from "../config/environment.js";
import type { AccessTokenPayload } from "../utils/jwt.js";
import type { AuthenticatedRequest } from "../types/index.js";

const isAccessTokenPayload = (
    payload: string | JwtPayload
): payload is JwtPayload & AccessTokenPayload => {
    return (
        typeof payload !== "string" &&
        typeof payload.sub === "string" &&
        typeof payload.role === "string" &&
        (
            payload.role === "student" ||
            payload.role === "instructor" ||
            payload.role === "admin"
        )
    );
};

export const authenticate = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        const [scheme, token] = authorization.split(" ");

        if (scheme !== "Bearer" || !token) {
            res.status(401).json({
                success: false,
                message: "Invalid authorization format",
            });
            return;
        }

        const decoded = jwt.verify(token, env.JWT_SECRET);

        if (!isAccessTokenPayload(decoded)) {
            res.status(401).json({
                success: false,
                message: "Invalid access token",
            });
            return;
        }

        req.user = {
            id: decoded.sub,
            role: decoded.role,
        };

        next();
    } catch {
        res.status(401).json({
            success: false,
            message: "Invalid or expired access token",
        });
    }
};
