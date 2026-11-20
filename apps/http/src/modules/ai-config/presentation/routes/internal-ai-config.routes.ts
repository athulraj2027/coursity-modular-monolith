import { Router, RequestHandler } from "express";
import { InternalAIConfigController } from "../controllers/internal-ai-config.controller";
import { internalAuthMiddleware as defaultInternalAuth } from "@/modules/interview/presentation/middlewares/internal-auth.middleware";

export interface InternalAIConfigRouteOptions {
  internalAuthMiddleware?: RequestHandler;
}

export class InternalAIConfigRoutes {
  public router: Router;

  constructor(
    private readonly controller: InternalAIConfigController,
    options: InternalAIConfigRouteOptions = {}
  ) {
    this.router = Router();
    const internalAuth = options.internalAuthMiddleware ?? defaultInternalAuth;
    this.initializeRoutes(internalAuth);
  }

  private initializeRoutes(internalAuth: RequestHandler) {
    this.router.use(internalAuth);

    // Endpoint for apps/ai-interview to retrieve decrypted runtime configuration
    this.router.get("/published", this.controller.getPublishedConfigHandler);
  }
}
