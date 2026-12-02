import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";

import router, { healthRouter } from "./routes";
import { internalInterviewRouter } from "@/modules/interview";
import { internalAIConfigRouter } from "@/modules/ai-config";
import { corsOptions as defaultCorsOptions } from "./config/cors";
import errorMiddleware from "./middlewares/err.middleware";
import notFoundMiddleware from "./middlewares/not-found.middleware";
import { globalRateLimiter } from "./middlewares/rate-limit.middleware";

export interface AppFactoryOptions {
    uploadsDir?: string;
    enableRateLimiting?: boolean;
    enableCors?: boolean;
    corsConfig?: cors.CorsOptions;
    apiRouter?: express.Router;
    healthRoute?: express.Router;
    internalInterviewRoute?: express.Router;
    internalAIConfigRoute?: express.Router;
}

export function ensureUploadsDirectory(targetDir: string): void {
    if (!fs.existsSync(targetDir)) {
        try {
            fs.mkdirSync(targetDir, { recursive: true });
        } catch { }
    }
}

export function createApp(options: AppFactoryOptions = {}): express.Express {
    const app = express();

    const uploadsDirectory = options.uploadsDir ?? path.join(process.cwd(), "uploads");
    ensureUploadsDirectory(uploadsDirectory);

    if (options.enableCors !== false) {
        app.use(cors(options.corsConfig ?? defaultCorsOptions));
    }

    app.use("/uploads", express.static(uploadsDirectory));
    app.use(express.json({ limit: "10mb" }));
    app.use(express.urlencoded({ extended: true, limit: "10mb" }));
    app.use(cookieParser());

    app.use("/health", options.healthRoute ?? healthRouter);

    // Internal Microservice Routes
    app.use("/internal/interviews", options.internalInterviewRoute ?? internalInterviewRouter);
    app.use("/internal/ai-config", options.internalAIConfigRoute ?? internalAIConfigRouter);

    if (options.enableRateLimiting !== false) {
        app.use("/api", globalRateLimiter, options.apiRouter ?? router);
    } else {
        app.use("/api", options.apiRouter ?? router);
    }

    app.use(notFoundMiddleware);
    app.use(errorMiddleware);

    return app;
}

export const app = createApp();
export default app;
