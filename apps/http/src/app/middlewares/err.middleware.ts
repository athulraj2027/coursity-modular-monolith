import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { STATUS_CODES } from "../config/status";
import { AppError } from "../errors/app.error";
import { ApiResponse } from "@/shared/utils/api-response";

export default function errorMiddleware(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
) {
    if (process.env.NODE_ENV !== "test") {
        console.error(`\n [Error Handler] ${req.method} ${req.url}:`, err);
    }

    if (err instanceof AppError) {
        return ApiResponse.error(
            res,
            err.message,
            err.statusCode,
            err.name || "Application Error"
        );
    }

    if (err instanceof ZodError) {
        const errors = err.issues.map((issue) => ({
            field: issue.path.join(".") || "root",
            message: issue.message,
        }));
        return ApiResponse.error(
            res,
            "Validation error",
            STATUS_CODES.BAD_REQUEST,
            "ValidationError",
            errors
        );
    }

    const statusCode = (err as any).statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR;
    const isDevelopment = process.env.NODE_ENV === "development";
    const errorDetail = isDevelopment ? err.message : "Internal Server Error";

    return ApiResponse.error(
        res,
        "Something went wrong on our end. Please try again later.",
        statusCode,
        errorDetail
    );
}
