import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

export const errorMiddleware = (error: unknown, req: Request, res: Response, next: NextFunction): void => {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof ZodError) {
        res.status(400).json({
            success: false,
            message: "Validation failed",
            requestId: req.id,
            errors: error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        });
        return;
    }

    if (error instanceof AppError && error.isOperational) {
        res.status(error.statusCode).json({
            success: false,
            message: error.message,
            requestId: req.id,
        });

        return;
    }

    req.log.error(
        {
            errorType: error instanceof Error
                ? error.name
                : "UnknownError",
        },
        "Unhandled application error"
    );

    res.status(500).json({
        success: false,
        message: "Internal server error",
        requestId: req.id,
        ...(env.NODE_ENV === "development" &&
            error instanceof Error && {
                stack: error.stack,
            }),
    });
};