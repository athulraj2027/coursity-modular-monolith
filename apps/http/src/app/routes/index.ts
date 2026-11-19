import express from 'express';
import authRouter from '@/modules/auth';
import userRouter from '@/modules/user';
import profileRouter from '@/modules/profile';
import planRouter from '@/modules/plan';
import subscriptionRouter from '@/modules/subscription';
import offerRouter from '@/modules/offer';
import categoryRouter from '@/modules/category';
import courseRouter from '@/modules/course';
import wishlistRouter from '@/modules/wishlist';
import bankDetailRouter from '@/modules/bank-detail';
import walletRouter from '@/modules/wallet';
import couponRouter from '@/modules/coupon';
import enrollmentRouter from '@/modules/enrollment';
import lectureRouter from '@/modules/lecture';
import noteRouter from '@/modules/note';
import homeworkRouter from '@/modules/homework';
import uploadRouter from '@/infrastructure/storage';
import { candidateInterviewRouter, adminInterviewRouter } from '@/modules/interview';
import { adminAIConfigRouter } from '@/modules/ai-config';
import healthRouter from './health.routes';

import { authMiddleware as defaultAuthMiddleware } from '@/app/middlewares/auth.middleware';
import { isBlockedMiddleware as defaultIsBlockedMiddleware } from '@/app/middlewares/is-blocked.middleware';
import { idempotencyMiddleware as defaultIdempotencyMiddleware } from '@/app/middlewares/idempotency.middleware';

export interface ApiRouterOptions {
    authRoute?: express.Router;
    userRoute?: express.Router;
    profileRoute?: express.Router;
    planRoute?: express.Router;
    subscriptionRoute?: express.Router;
    offerRoute?: express.Router;
    categoryRoute?: express.Router;
    courseRoute?: express.Router;
    wishlistRoute?: express.Router;
    bankDetailRoute?: express.Router;
    walletRoute?: express.Router;
    couponRoute?: express.Router;
    enrollmentRoute?: express.Router;
    lectureRoute?: express.Router;
    noteRoute?: express.Router;
    homeworkRoute?: express.Router;
    uploadRoute?: express.Router;
    candidateInterviewRoute?: express.Router;
    adminInterviewRoute?: express.Router;
    adminAIConfigRoute?: express.Router;
    healthRoute?: express.Router;
    authMiddlewareFn?: express.RequestHandler;
    isBlockedMiddlewareFn?: express.RequestHandler;
    idempotencyMiddlewareFn?: express.RequestHandler;
}

export function createApiRouter(options: ApiRouterOptions = {}): express.Router {
    const router = express.Router();

    const idempotency = options.idempotencyMiddlewareFn ?? defaultIdempotencyMiddleware;
    const authMw = options.authMiddlewareFn ?? defaultAuthMiddleware;
    const isBlockedMw = options.isBlockedMiddlewareFn ?? defaultIsBlockedMiddleware;

    router.use(idempotency);
    router.use("/auth", options.authRoute ?? authRouter);
    router.use("/subscriptions", options.subscriptionRoute ?? subscriptionRouter);
    router.use("/plans", options.subscriptionRoute ?? subscriptionRouter);
    router.use("/plans", options.planRoute ?? planRouter);
    router.use("/offers", options.offerRoute ?? offerRouter);
    router.use("/", options.offerRoute ?? offerRouter);
    router.use("/categories", options.categoryRoute ?? categoryRouter);
    router.use("/courses", options.courseRoute ?? courseRouter);
    router.use("/lectures", options.lectureRoute ?? lectureRouter);
    router.use("/notes", options.noteRoute ?? noteRouter);
    router.use("/homework", options.homeworkRoute ?? homeworkRouter);
    router.use("/wishlist", options.wishlistRoute ?? wishlistRouter);
    router.use("/bank-details", options.bankDetailRoute ?? bankDetailRouter);
    router.use("/admin/bank-details", options.bankDetailRoute ?? bankDetailRouter);
    router.use("/banks", options.bankDetailRoute ?? bankDetailRouter);
    router.use("/wallet", options.walletRoute ?? walletRouter);
    router.use("/wallets", options.walletRoute ?? walletRouter);
    router.use("/coupons", options.couponRoute ?? couponRouter);
    router.use("/teacher/coupons", options.couponRoute ?? couponRouter);
    router.use("/enrollments", options.enrollmentRoute ?? enrollmentRouter);
    router.use("/learning", options.enrollmentRoute ?? enrollmentRouter);
    router.use("/certificates", options.enrollmentRoute ?? enrollmentRouter);
    router.use("/interviews", options.candidateInterviewRoute ?? candidateInterviewRouter);
    router.use("/admin/interviews", options.adminInterviewRoute ?? adminInterviewRouter);
    router.use("/admin/ai", options.adminAIConfigRoute ?? adminAIConfigRouter);
    router.use("/upload", options.uploadRoute ?? uploadRouter);
    router.use("/users", authMw, isBlockedMw, options.userRoute ?? userRouter);
    router.use("/profile", authMw, isBlockedMw, options.profileRoute ?? profileRouter);

    router.use("/health", options.healthRoute ?? healthRouter);

    return router;
}

const router = createApiRouter();

export { healthRouter };
export default router;
