import { Schema, model } from "mongoose";

export interface IRefreshToken {
    _id: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    revokedAt?: Date | null;
    createdAt?: Date;
    updatedAt?: Date;
}

const refreshTokenSchema = new Schema<IRefreshToken>(
    {
        _id: {
            type: String,
            required: true,
        },

        userId: {
            type: String,
            required: true,
            index: true,
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true,
        },

        expiresAt: {
            type: Date,
            required: true,
        },

        revokedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

refreshTokenSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

export const RefreshToken = model<IRefreshToken>(
    "RefreshToken",
    refreshTokenSchema
);