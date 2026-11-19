import http from "http";
import express from "express";
import defaultApp from "./app";
import { env } from "./config/env";
import { redis as defaultRedis } from "@/infrastructure/redis/redis.client";
import { startEmailWorker, closeEmailWorker } from "@/infrastructure/email";
import { seed as defaultSeed } from "./seed";

export interface IRedisLifecycle {
    status: string;
    connect(): Promise<unknown>;
    quit(): Promise<unknown>;
}

export interface IEmailWorkerLifecycle {
    start(): void;
    close(): Promise<void>;
}

export interface IServerLogger {
    log(msg: string): void;
    warn(msg: string, ...args: unknown[]): void;
    error(msg: string, ...args: unknown[]): void;
}

export interface ServerBootstrapDependencies {
    app?: express.Express;
    port?: number;
    env?: string;
    redisClient?: IRedisLifecycle;
    emailWorker?: IEmailWorkerLifecycle;
    seedRunner?: () => Promise<void>;
    logger?: IServerLogger;
    serverFactory?: (app: express.Express) => http.Server;
}

export class ServerBootstrap {
    private readonly app: express.Express;
    private readonly port: number;
    private readonly environment: string;
    private readonly redisClient: IRedisLifecycle;
    private readonly emailWorker: IEmailWorkerLifecycle;
    private readonly seedRunner: () => Promise<void>;
    private readonly logger: IServerLogger;
    private readonly server: http.Server;
    private isStarted = false;

    constructor(deps: ServerBootstrapDependencies = {}) {
        this.app = deps.app ?? defaultApp;
        this.port = deps.port ?? env.PORT;
        this.environment = deps.env ?? env.NODE_ENV;
        this.redisClient = deps.redisClient ?? defaultRedis;
        this.emailWorker = deps.emailWorker ?? {
            start: startEmailWorker,
            close: closeEmailWorker,
        };
        this.seedRunner = deps.seedRunner ?? defaultSeed;
        this.logger = deps.logger ?? console;
        this.server = deps.serverFactory ? deps.serverFactory(this.app) : http.createServer(this.app);
    }

    public getServer(): http.Server {
        return this.server;
    }

    public async start(): Promise<http.Server> {
        try {
            if (this.redisClient.status === "wait") {
                await this.redisClient.connect().catch((err) => {
                    this.logger.warn(`⚠️ Redis connection failed on startup: ${err?.message || err || "Could not connect"}`);
                });
            }

            this.emailWorker.start();
            await this.seedRunner();

            return await new Promise<http.Server>((resolve) => {
                this.server.listen(this.port, () => {
                    this.isStarted = true;
                    this.logger.log(`\n🚀 Server running on http://localhost:${this.port}`);
                    this.logger.log(`🌍 Environment: ${this.environment}`);
                    this.logger.log(`⚡ Internal microservices enabled (Interview & AI-Config)\n`);
                    resolve(this.server);
                });
            });
        } catch (error) {
            this.logger.error("❌ Failed to start server:", error);
            throw error;
        }
    }

    public async shutdown(): Promise<void> {
        this.logger.log("\n🛑 Server shutting down gracefully...");
        return new Promise<void>((resolve) => {
            this.server.close(async () => {
                try {
                    await this.emailWorker.close();
                    if (this.redisClient.status === "ready" || this.redisClient.status === "connect") {
                        await this.redisClient.quit();
                        this.logger.log("📦 Redis disconnected");
                    }
                } catch { }
                this.logger.log("✅ Server closed");
                this.isStarted = false;
                resolve();
            });
        });
    }

    public bindProcessSignals(processRef: NodeJS.Process = process): void {
        const handleShutdown = async () => {
            await this.shutdown();
            processRef.exit(0);
        };
        processRef.on("SIGTERM", handleShutdown);
        processRef.on("SIGINT", handleShutdown);
    }
}

export const serverBootstrap = new ServerBootstrap();

if (process.env.NODE_ENV !== "test" && require.main === module) {
    serverBootstrap.bindProcessSignals();
    serverBootstrap.start().catch(() => {
        process.exit(1);
    });
}

export default serverBootstrap;
