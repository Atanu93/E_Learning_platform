import type { Request } from "express";
import type { UserRole } from "../models/User.js";

export interface AuthUser {
    id: string;
    role: UserRole;
}

export interface AuthenticatedRequest extends Request {
    user?: AuthUser;
}