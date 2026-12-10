import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/environment.js";
import type { UserRole } from "../models/User.js";

export interface AccessTokenPayload {
    sub: string;
    role: UserRole;
}

export const generateAccessToken = (
    userId: string,
    role: UserRole
): string => {
    const payload: AccessTokenPayload = {
        sub: userId,
        role,
    };

    const options: SignOptions = {
        expiresIn: env.JWT_EXPIRY as SignOptions["expiresIn"],
    };

    return jwt.sign(payload, env.JWT_SECRET, options);
};