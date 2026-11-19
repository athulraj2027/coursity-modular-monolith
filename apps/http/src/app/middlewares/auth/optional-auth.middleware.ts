import { NextFunction, Request, Response } from "express";
import { ITokenService } from "@/infrastructure/security";
import { extractAccessToken } from "./token.utils";
import { ITokenVerifier } from "./auth.middleware";

export const createOptionalAuthMiddleware = (tokenService: ITokenVerifier | ITokenService) => {
    return (req: Request, _res: Response, next: NextFunction) => {
        try {
            const token = extractAccessToken(req);
            if (token) {
                req.user = tokenService.verifyAccessToken(token);
            }
            next();
        } catch {
            // Optional auth silently continues if token is missing or invalid
            req.user = undefined;
            next();
        }
    };
};
