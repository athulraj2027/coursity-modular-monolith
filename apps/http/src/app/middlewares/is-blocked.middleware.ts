import { NextFunction, Request, Response } from "express";
import { ForbiddenError, UnauthorizedError } from "@/app/errors";
import { clearAuthCookies } from "@/app/config/cookie";
import { PrismaUserRepository } from "@/modules/user/infrastructure/repositories/prisma-user.repository";
import { RedisTokenRepository } from "@/modules/auth/infrastructure/repositories/redis-token.repository";

export interface IUserBlockCheckRepository {
    findById(id: string): Promise<{ id: string; isBlocked?: boolean } | null>;
}

export interface ITokenRevocationRepository {
    deleteRefreshToken(userId: string): Promise<any>;
}

// Lazy defaults to avoid eager database / Redis connection at module import time
let cachedUserRepo: IUserBlockCheckRepository | null = null;
let cachedTokenRepo: ITokenRevocationRepository | null = null;

export function getDefaultUserRepo(): IUserBlockCheckRepository {
    if (!cachedUserRepo) {
        cachedUserRepo = new PrismaUserRepository();
    }
    return cachedUserRepo;
}

export function getDefaultTokenRepo(): ITokenRevocationRepository {
    if (!cachedTokenRepo) {
        cachedTokenRepo = new RedisTokenRepository();
    }
    return cachedTokenRepo;
}

export const createIsBlockedMiddleware = (
    userRepository?: IUserBlockCheckRepository,
    tokenRepository?: ITokenRevocationRepository
) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user || !req.user.userId) {
                clearAuthCookies(res);
                throw new UnauthorizedError("Authentication required. Please sign in again.");
            }

            const userRepo = userRepository ?? getDefaultUserRepo();
            const tokenRepo = tokenRepository ?? getDefaultTokenRepo();

            const user = await userRepo.findById(req.user.userId);
            if (!user) {
                clearAuthCookies(res);
                throw new UnauthorizedError("User account no longer exists.");
            }

            if (user.isBlocked) {
                clearAuthCookies(res);
                try {
                    await tokenRepo.deleteRefreshToken(user.id);
                } catch {
                    // Ignore cache cleanup error on blocked rejection
                }
                throw new ForbiddenError("Your account has been blocked. Please contact support.");
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

export const isBlockedMiddleware = createIsBlockedMiddleware();
export default isBlockedMiddleware;
