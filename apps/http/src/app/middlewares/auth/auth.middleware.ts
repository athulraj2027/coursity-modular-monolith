import { NextFunction, Request, Response } from "express";
import { UnauthorizedError } from "@/app/errors";
import { ITokenService } from "@/infrastructure/security";
import { extractAccessToken } from "./token.utils";
import { AuthUserPayload } from "./types";

export interface ITokenVerifier {
    verifyAccessToken(token: string): AuthUserPayload | any;
}

export const createAuthMiddleware = (tokenService: ITokenVerifier | ITokenService) => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const token = extractAccessToken(req);
            if (!token)
                throw new UnauthorizedError("Authentication required. Please sign in.");
            req.user = tokenService.verifyAccessToken(token);
            next();
        } catch (error: any) {
            next(new UnauthorizedError(error?.message || "Invalid or expired token"));
        }
    };
};
