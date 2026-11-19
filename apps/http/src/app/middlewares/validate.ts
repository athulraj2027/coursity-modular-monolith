import { STATUS_CODES } from "@/app/config/status";
import { NextFunction, Request, Response } from "express";
import { z, ZodError } from "zod";
import { ApiResponse } from "@/shared/utils/api-response";

export type ValidationTarget = "body" | "query" | "params" | "headers";

export function validate(schema: z.ZodSchema, target: ValidationTarget = "body") {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (target === "body" && (!req.body || typeof req.body !== "object")) {
                return ApiResponse.error(
                    res,
                    "Request body is required and must be JSON",
                    STATUS_CODES.BAD_REQUEST,
                    "ValidationError",
                    [{ field: "body", message: "Request body is required and must be JSON" }]
                );
            }

            const dataToValidate = (req as any)[target] ?? {};
            const parsed = await schema.parseAsync(dataToValidate);
            (req as any)[target] = parsed;
            next();
        } catch (error) {
            if (error instanceof ZodError) {
                const errors = error.issues.map((issue) => ({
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
            next(error);
        }
    };
}

export default validate;
