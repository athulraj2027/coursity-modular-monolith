import { describe, it, before } from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import express, { Request, Response } from "express";

// Errors
import {
    AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    UnprocessableEntityError,
    InternalServerError,
    TooManyRequestsError,
    MethodNotAllowedError,
} from "../src/app/errors";

// Middlewares
import { validate } from "../src/app/middlewares/validate";
import { createAuthMiddleware, createOptionalAuthMiddleware, ITokenVerifier } from "../src/app/middlewares/auth";
import { createIsBlockedMiddleware, IUserBlockCheckRepository, ITokenRevocationRepository } from "../src/app/middlewares/is-blocked.middleware";
import { requireRoles } from "../src/app/middlewares/role.middleware";
import errorMiddleware from "../src/app/middlewares/err.middleware";
import notFoundMiddleware from "../src/app/middlewares/not-found.middleware";

// App Factory & Routing
import { createApp } from "../src/app/app";
import { createApiRouter } from "../src/app/routes";

// Seed Registry
import { SeedRegistry, ISeedTask, ISeedLogger } from "../src/app/seed";

// Server Bootstrap
import { ServerBootstrap, IRedisLifecycle, IEmailWorkerLifecycle, IServerLogger } from "../src/app/server";

// Helpers for mock express req/res
function createMockReq(overrides: Partial<Request> = {}): Request {
    return {
        headers: {},
        cookies: {},
        body: {},
        query: {},
        params: {},
        method: "GET",
        url: "/test",
        ...overrides,
    } as unknown as Request;
}

function createMockRes(): { res: Response; written: { status?: number; json?: any; cookiesCleared?: string[] } } {
    const written: { status?: number; json?: any; cookiesCleared?: string[] } = {
        cookiesCleared: [],
    };
    const res = {
        statusCode: 200,
        status(code: number) {
            written.status = code;
            this.statusCode = code;
            return this;
        },
        json(payload: any) {
            written.json = payload;
            return this;
        },
        setHeader() {
            return this;
        },
        clearCookie(name: string) {
            written.cookiesCleared?.push(name);
            return this;
        },
    } as unknown as Response;

    return { res, written };
}

describe("App Layer SOLID Principles Suite", () => {
    before(() => {
        process.env.NODE_ENV = "test";
    });

    describe("1. Error Hierarchy - Liskov Substitution (LSP) & Single Responsibility (SRP)", () => {
        it("should ensure all subclasses inherit from AppError and Error", () => {
            const errors = [
                new BadRequestError("Bad request"),
                new UnauthorizedError("Unauthorized"),
                new ForbiddenError("Forbidden"),
                new NotFoundError("Not found"),
                new ConflictError("Conflict"),
                new UnprocessableEntityError("Unprocessable"),
                new InternalServerError("Internal error"),
                new TooManyRequestsError("Rate limited"),
                new MethodNotAllowedError("Method not allowed"),
            ];

            for (const err of errors) {
                assert.ok(err instanceof Error);
                assert.ok(err instanceof AppError);
                assert.equal(typeof err.name, "string");
                assert.equal(err.name, err.constructor.name);
                assert.equal(err.isOperational, true);
                assert.ok(err.statusCode >= 400 && err.statusCode < 600);
            }
        });

        it("should assign correct HTTP status codes to each error subclass", () => {
            assert.equal(new BadRequestError().statusCode, 400);
            assert.equal(new UnauthorizedError().statusCode, 401);
            assert.equal(new ForbiddenError().statusCode, 403);
            assert.equal(new NotFoundError().statusCode, 404);
            assert.equal(new MethodNotAllowedError().statusCode, 405);
            assert.equal(new ConflictError().statusCode, 409);
            assert.equal(new UnprocessableEntityError().statusCode, 422);
            assert.equal(new TooManyRequestsError().statusCode, 429);
            assert.equal(new InternalServerError().statusCode, 500);
        });

        it("should properly serialize and capture custom operational flags", () => {
            const customErr = new AppError("I'm a teapot", 418, false);
            assert.equal(customErr.statusCode, 418);
            assert.equal(customErr.message, "I'm a teapot");
            assert.equal(customErr.isOperational, false);
            assert.equal(customErr.name, "AppError");
        });
    });

    describe("2. Request Validation Middleware - SRP & Open/Closed (OCP)", () => {
        const bodySchema = z.object({
            title: z.string().min(3),
            amount: z.number().positive(),
        });

        it("should validate and sanitize req.body by default", async () => {
            const mw = validate(bodySchema);
            const req = createMockReq({ body: { title: "Test Title", amount: 100 } });
            const { res } = createMockRes();
            let calledNext = false;
            let capturedError: any = null;

            await mw(req, res, (err) => {
                calledNext = true;
                capturedError = err;
            });

            assert.equal(calledNext, true);
            assert.equal(capturedError, undefined);
            assert.equal(req.body.title, "Test Title");
            assert.equal(req.body.amount, 100);
        });

        it("should respond with 400 on invalid body payload with detailed issues", async () => {
            const mw = validate(bodySchema);
            const req = createMockReq({ body: { title: "x", amount: -5 } });
            const { res, written } = createMockRes();
            let calledNext = false;

            await mw(req, res, () => {
                calledNext = true;
            });

            assert.equal(calledNext, false);
            assert.equal(written.status, 400);
            assert.equal(written.json?.success, false);
            assert.equal(written.json?.message, "Validation error");
            assert.ok(Array.isArray(written.json?.errors));
            assert.equal(written.json.errors.length, 2);
        });

        it("should validate query parameters when target is 'query'", async () => {
            const querySchema = z.object({
                page: z.coerce.number().min(1),
                search: z.string().optional(),
            });

            const mw = validate(querySchema, "query");
            const req = createMockReq({ query: { page: "2", search: "react" } as any });
            const { res } = createMockRes();
            let calledNext = false;

            await mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal(req.query.page, 2);
            assert.equal(req.query.search, "react");
        });

        it("should validate route params when target is 'params'", async () => {
            const paramsSchema = z.object({
                courseId: z.string().uuid(),
            });

            const mw = validate(paramsSchema, "params");
            const validReq = createMockReq({ params: { courseId: "123e4567-e89b-12d3-a456-426614174000" } });
            const { res } = createMockRes();
            let validPassed = false;

            await mw(validReq, res, (err) => {
                validPassed = true;
                assert.ifError(err);
            });
            assert.equal(validPassed, true);

            const invalidReq = createMockReq({ params: { courseId: "not-a-uuid" } });
            const { res: invalidRes, written } = createMockRes();
            let calledNext = false;
            await mw(invalidReq, invalidRes, () => {
                calledNext = true;
            });
            assert.equal(calledNext, false);
            assert.equal(written.status, 400);
        });
    });

    describe("3. Authentication Middlewares - Interface Segregation (ISP) & DIP", () => {
        class MockTokenVerifier implements ITokenVerifier {
            public shouldThrow = false;
            public mockPayload = { userId: "user-123", email: "user@example.com", role: "STUDENT" };

            verifyAccessToken(token: string): any {
                if (this.shouldThrow || token === "invalid-token") {
                    throw new Error("Invalid or expired token");
                }
                return this.mockPayload;
            }
        }

        it("should authenticate via Bearer Authorization header", () => {
            const verifier = new MockTokenVerifier();
            const mw = createAuthMiddleware(verifier);
            const req = createMockReq({
                headers: { authorization: "Bearer valid-token" },
            });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal((req as any).user?.userId, "user-123");
            assert.equal((req as any).user?.role, "STUDENT");
        });

        it("should authenticate via cookie accessToken if header is absent", () => {
            const verifier = new MockTokenVerifier();
            const mw = createAuthMiddleware(verifier);
            const req = createMockReq({
                cookies: { accessToken: "valid-token" },
            });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal((req as any).user?.userId, "user-123");
        });

        it("should reject with UnauthorizedError when no token is present", () => {
            const verifier = new MockTokenVerifier();
            const mw = createAuthMiddleware(verifier);
            const req = createMockReq();
            const { res } = createMockRes();
            let capturedErr: any = null;

            mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof UnauthorizedError);
            assert.equal(capturedErr.statusCode, 401);
        });

        it("should reject with UnauthorizedError when token verification fails", () => {
            const verifier = new MockTokenVerifier();
            verifier.shouldThrow = true;
            const mw = createAuthMiddleware(verifier);
            const req = createMockReq({
                headers: { authorization: "Bearer bad-token" },
            });
            const { res } = createMockRes();
            let capturedErr: any = null;

            mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof UnauthorizedError);
        });

        it("optionalAuth should attach user when valid token provided", () => {
            const verifier = new MockTokenVerifier();
            const mw = createOptionalAuthMiddleware(verifier);
            const req = createMockReq({
                headers: { authorization: "Bearer valid-token" },
            });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal((req as any).user?.userId, "user-123");
        });

        it("optionalAuth should pass silently without user when no token provided", () => {
            const verifier = new MockTokenVerifier();
            const mw = createOptionalAuthMiddleware(verifier);
            const req = createMockReq();
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal((req as any).user, undefined);
        });

        it("optionalAuth should pass silently without user when token is invalid", () => {
            const verifier = new MockTokenVerifier();
            verifier.shouldThrow = true;
            const mw = createOptionalAuthMiddleware(verifier);
            const req = createMockReq({
                headers: { authorization: "Bearer bad-token" },
            });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal((req as any).user, undefined);
        });
    });

    describe("4. Blocked User Check Middleware - ISP & DIP", () => {
        class MockUserRepo implements IUserBlockCheckRepository {
            public users = new Map<string, { id: string; isBlocked?: boolean }>();

            async findById(id: string) {
                return this.users.get(id) || null;
            }
        }

        class MockTokenRepo implements ITokenRevocationRepository {
            public deletedUsers: string[] = [];

            async deleteRefreshToken(userId: string) {
                this.deletedUsers.push(userId);
            }
        }

        it("should allow active user to proceed", async () => {
            const userRepo = new MockUserRepo();
            const tokenRepo = new MockTokenRepo();
            userRepo.users.set("user-1", { id: "user-1", isBlocked: false });

            const mw = createIsBlockedMiddleware(userRepo, tokenRepo);
            const req = createMockReq({ user: { userId: "user-1" } as any });
            const { res } = createMockRes();
            let calledNext = false;

            await mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
            assert.equal(tokenRepo.deletedUsers.length, 0);
        });

        it("should block and clear cookies if user isBlocked is true", async () => {
            const userRepo = new MockUserRepo();
            const tokenRepo = new MockTokenRepo();
            userRepo.users.set("user-blocked", { id: "user-blocked", isBlocked: true });

            const mw = createIsBlockedMiddleware(userRepo, tokenRepo);
            const req = createMockReq({ user: { userId: "user-blocked" } as any });
            const { res, written } = createMockRes();
            let capturedErr: any = null;

            await mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof ForbiddenError);
            assert.equal(capturedErr.statusCode, 403);
            assert.ok(tokenRepo.deletedUsers.includes("user-blocked"));
            assert.ok((written.cookiesCleared?.length ?? 0) >= 2);
        });

        it("should reject with UnauthorizedError if user record does not exist", async () => {
            const userRepo = new MockUserRepo();
            const tokenRepo = new MockTokenRepo();

            const mw = createIsBlockedMiddleware(userRepo, tokenRepo);
            const req = createMockReq({ user: { userId: "ghost-user" } as any });
            const { res, written } = createMockRes();
            let capturedErr: any = null;

            await mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof UnauthorizedError);
            assert.ok((written.cookiesCleared?.length ?? 0) >= 2);
        });
    });

    describe("5. Role Authorization Middleware - SRP", () => {
        it("should permit matching single role", () => {
            const mw = requireRoles("ADMIN");
            const req = createMockReq({ user: { userId: "u1", role: "ADMIN" } as any });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
        });

        it("should perform case-insensitive role comparison", () => {
            const mw = requireRoles("admin", "instructor");
            const req = createMockReq({ user: { userId: "u1", role: "ADMIN" } as any });
            const { res } = createMockRes();
            let calledNext = false;

            mw(req, res, (err) => {
                calledNext = true;
                assert.ifError(err);
            });

            assert.equal(calledNext, true);
        });

        it("should reject with ForbiddenError when user lacks required role", () => {
            const mw = requireRoles("ADMIN");
            const req = createMockReq({ user: { userId: "u1", role: "STUDENT" } as any });
            const { res } = createMockRes();
            let capturedErr: any = null;

            mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof ForbiddenError);
            assert.equal(capturedErr.statusCode, 403);
        });

        it("should reject with UnauthorizedError when user is not signed in", () => {
            const mw = requireRoles("ADMIN");
            const req = createMockReq();
            const { res } = createMockRes();
            let capturedErr: any = null;

            mw(req, res, (err) => {
                capturedErr = err;
            });

            assert.ok(capturedErr instanceof UnauthorizedError);
            assert.equal(capturedErr.statusCode, 401);
        });
    });

    describe("6. Error & Not Found Middlewares - LSP & SRP", () => {
        it("errorMiddleware should serialize AppError correctly", () => {
            const err = new ConflictError("Resource already exists");
            const req = createMockReq();
            const { res, written } = createMockRes();
            let nextCalled = false;

            errorMiddleware(err, req, res, () => {
                nextCalled = true;
            });

            assert.equal(written.status, 409);
            assert.equal(written.json?.success, false);
            assert.equal(written.json?.message, "Resource already exists");
            assert.equal(nextCalled, false);
        });

        it("errorMiddleware should catch and format ZodError as 400 Bad Request", () => {
            const schema = z.object({ email: z.string().email() });
            const parseResult = schema.safeParse({ email: "invalid" });
            assert.equal(parseResult.success, false);

            const req = createMockReq();
            const { res, written } = createMockRes();

            errorMiddleware((parseResult as any).error, req, res, () => {});

            assert.equal(written.status, 400);
            assert.equal(written.json?.success, false);
            assert.equal(written.json?.message, "Validation error");
            assert.ok(Array.isArray(written.json?.errors));
        });

        it("errorMiddleware should catch generic Error as 500 Internal Server Error", () => {
            const genericErr = new Error("Database crashed");
            const req = createMockReq();
            const { res, written } = createMockRes();

            errorMiddleware(genericErr, req, res, () => {});

            assert.equal(written.status, 500);
            assert.equal(written.json?.success, false);
            assert.equal(written.json?.message, "Something went wrong on our end. Please try again later.");
        });

        it("notFoundMiddleware should return 404 with standard envelope", () => {
            const req = createMockReq();
            const { res, written } = createMockRes();

            notFoundMiddleware(req, res, () => {});

            assert.equal(written.status, 404);
            assert.equal(written.json?.success, false);
            assert.equal(written.json?.message, "Not Found");
        });
    });

    describe("7. Seed Registry - Open/Closed (OCP) & SRP", () => {
        it("should execute registered seed tasks in order", async () => {
            const executionOrder: string[] = [];
            const registry = new SeedRegistry();

            registry.register({
                name: "first task",
                run: async () => {
                    executionOrder.push("first");
                },
            });

            registry.register({
                name: "second task",
                run: async () => {
                    executionOrder.push("second");
                },
            });

            const mockLogger: ISeedLogger = {
                error: () => {},
            };

            const result = await registry.runAll(mockLogger);

            assert.equal(result.success, true);
            assert.deepEqual(executionOrder, ["first", "second"]);
            assert.deepEqual(result.executed, ["first task", "second task"]);
            assert.equal(Object.keys(result.errors).length, 0);
        });

        it("should isolate task failures without stopping subsequent tasks", async () => {
            const registry = new SeedRegistry();
            const executedTasks: string[] = [];
            const loggedErrors: string[] = [];

            registry.register({
                name: "failing-task",
                run: async () => {
                    throw new Error("Seed table locked");
                },
            });

            registry.register({
                name: "successful-task",
                run: async () => {
                    executedTasks.push("successful-task");
                },
            });

            const mockLogger: ISeedLogger = {
                error: (msg) => {
                    loggedErrors.push(msg);
                },
            };

            const result = await registry.runAll(mockLogger);

            assert.equal(result.success, false);
            assert.deepEqual(result.executed, ["successful-task"]);
            assert.ok(result.errors["failing-task"]);
            assert.equal(loggedErrors.length, 1);
        });

        it("should replace tasks idempotently when re-registered with same name", () => {
            const registry = new SeedRegistry();
            registry.register({ name: "plan-seed", run: async () => {} });
            assert.equal(registry.getTasks().length, 1);

            registry.register({ name: "plan-seed", run: async () => {} });
            assert.equal(registry.getTasks().length, 1);
        });
    });

    describe("8. Server Bootstrap - SRP & DIP", () => {
        class MockRedisClient implements IRedisLifecycle {
            public status = "wait";
            public connected = false;
            public disconnected = false;

            async connect() {
                this.connected = true;
                this.status = "ready";
            }

            async quit() {
                this.disconnected = true;
                this.status = "end";
            }
        }

        class MockEmailWorker implements IEmailWorkerLifecycle {
            public started = false;
            public closed = false;

            start() {
                this.started = true;
            }

            async close() {
                this.closed = true;
            }
        }

        it("should manage complete start and graceful shutdown lifecycle with injected deps", async () => {
            const redis = new MockRedisClient();
            const emailWorker = new MockEmailWorker();
            let seedExecuted = false;
            const logMessages: string[] = [];

            const mockLogger: IServerLogger = {
                log: (msg) => logMessages.push(msg),
                warn: (msg) => logMessages.push(msg),
                error: (msg) => logMessages.push(msg),
            };

            // Fake HTTP Server that avoids binding real system ports
            class FakeHttpServer {
                public listening = false;
                public closed = false;

                listen(_port: number, cb: () => void) {
                    this.listening = true;
                    cb();
                    return this;
                }

                close(cb: () => void) {
                    this.closed = true;
                    cb();
                    return this;
                }
            }

            const fakeServer = new FakeHttpServer();

            const bootstrap = new ServerBootstrap({
                redisClient: redis,
                emailWorker,
                seedRunner: async () => {
                    seedExecuted = true;
                },
                logger: mockLogger,
                serverFactory: () => fakeServer as any,
                port: 9999,
                env: "test",
            });

            await bootstrap.start();

            assert.equal(redis.connected, true);
            assert.equal(emailWorker.started, true);
            assert.equal(seedExecuted, true);
            assert.equal(fakeServer.listening, true);

            await bootstrap.shutdown();

            assert.equal(emailWorker.closed, true);
            assert.equal(redis.disconnected, true);
            assert.equal(fakeServer.closed, true);
        });
    });

    describe("9. App Factory & Api Router Configuration - SRP & OCP", () => {
        it("should create express instance with customizable options", () => {
            const customRouter = express.Router();
            customRouter.get("/ping", (_req, res) => {
                res.json({ pong: true });
            });

            const customApp = createApp({
                enableCors: false,
                enableRateLimiting: false,
                apiRouter: customRouter,
            });

            assert.ok(customApp);
            assert.equal(typeof customApp.use, "function");
        });

        it("createApiRouter should allow custom sub-routers and middleware overrides", () => {
            const customAuth = express.Router();
            let authCalled = false;
            customAuth.get("/test", (_req, res) => {
                authCalled = true;
                res.json({ ok: true });
            });

            const apiRouter = createApiRouter({
                authRoute: customAuth,
            });

            assert.ok(apiRouter);
            assert.equal(typeof apiRouter.use, "function");
        });
    });
});
