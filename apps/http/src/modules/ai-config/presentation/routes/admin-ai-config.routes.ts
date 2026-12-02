import { Router, RequestHandler } from "express";
import { AdminAIConfigController } from "../controllers/admin-ai-config.controller";
import defaultAuthMiddleware from "@/app/middlewares/auth.middleware";
import { isBlockedMiddleware as defaultIsBlockedMiddleware } from "@/app/middlewares/is-blocked.middleware";
import { requireRoles as defaultRequireRoles } from "@/app/middlewares/role.middleware";
import validate from "@/app/middlewares/validate";
import {
  createAIProviderSchema,
  updateAIProviderSchema,
  createAIModelSchema,
  updateAIModelSchema,
  createAICredentialSchema,
  rotateAICredentialSchema,
  saveDraftConfigSchema,
  publishConfigSchema,
  rollbackConfigSchema,
} from "../schemas/ai-config.schemas";

export interface AdminAIConfigRouteOptions {
  authMiddleware?: RequestHandler;
  isBlockedMiddleware?: RequestHandler;
  adminRoleMiddleware?: RequestHandler;
}

export class AdminAIConfigRoutes {
  public router: Router;

  constructor(
    private readonly controller: AdminAIConfigController,
    options: AdminAIConfigRouteOptions = {}
  ) {
    this.router = Router();
    const auth = options.authMiddleware ?? defaultAuthMiddleware;
    const isBlocked = options.isBlockedMiddleware ?? defaultIsBlockedMiddleware;
    const adminRole = options.adminRoleMiddleware ?? defaultRequireRoles("ADMIN");

    this.initializeRoutes(auth, isBlocked, adminRole);
  }

  private initializeRoutes(
    auth: RequestHandler,
    isBlocked: RequestHandler,
    adminRole: RequestHandler
  ) {
    this.router.use(auth);
    this.router.use(isBlocked);
    this.router.use(adminRole);

    // 1. Providers (4 routes)
    this.router.get("/providers", this.controller.getProviders);
    this.router.post("/providers", validate(createAIProviderSchema), this.controller.createProvider);
    this.router.get("/providers/:id", this.controller.getProviderById);
    this.router.patch("/providers/:id", validate(updateAIProviderSchema), this.controller.updateProvider);

    // 2. Models (3 routes)
    this.router.get("/models", this.controller.getModels);
    this.router.post("/models", validate(createAIModelSchema), this.controller.createModel);
    this.router.patch("/models/:id", validate(updateAIModelSchema), this.controller.updateModel);

    // 3. Credentials (5 routes)
    this.router.get("/credentials", this.controller.getCredentials);
    this.router.post("/credentials", validate(createAICredentialSchema), this.controller.createCredential);
    this.router.patch("/credentials/:id", validate(rotateAICredentialSchema), this.controller.rotateCredential);
    this.router.delete("/credentials/:id", this.controller.revokeCredential);
    this.router.post("/credentials/:id/test", this.controller.testCredential);

    // 4. Configuration Versions & Agents (6 routes)
    this.router.get("/config", this.controller.getConfig);
    this.router.post("/config/draft", validate(saveDraftConfigSchema), this.controller.saveDraft);
    this.router.post("/config/publish", validate(publishConfigSchema), this.controller.publishConfig);
    this.router.post("/config/rollback", validate(rollbackConfigSchema), this.controller.rollbackConfig);
    this.router.get("/config/versions", this.controller.getVersions);
    this.router.get("/audit", this.controller.getAuditLogs);
  }
}
