import { PrismaAIProviderRepository } from "./infrastructure/repositories/prisma-ai-provider.repository";
import { PrismaAIModelRepository } from "./infrastructure/repositories/prisma-ai-model.repository";
import { PrismaAICredentialRepository } from "./infrastructure/repositories/prisma-ai-credential.repository";
import { PrismaAIConfigVersionRepository } from "./infrastructure/repositories/prisma-ai-config-version.repository";
import { PrismaAIAuditLogRepository } from "./infrastructure/repositories/prisma-ai-audit-log.repository";
import { AesEncryptedSecretStorage } from "./infrastructure/security/aes-encrypted-secret.storage";
import { ProviderConnectivityChecker } from "./infrastructure/validation/provider-connectivity.checker";
import { seedDefaultAIProviders } from "./infrastructure/seed/default-ai-providers.seed";

import { ManageProvidersUseCase } from "./application/use-cases/manage-providers.usecase";
import { ManageModelsUseCase } from "./application/use-cases/manage-models.usecase";
import { ManageCredentialsUseCase } from "./application/use-cases/manage-credentials.usecase";
import { TestCredentialUseCase } from "./application/use-cases/test-credential.usecase";
import { ManageConfigVersionUseCase } from "./application/use-cases/manage-config-version.usecase";
import { GetPublishedInternalConfigUseCase } from "./application/use-cases/get-published-internal-config.usecase";

import { AdminAIConfigController } from "./presentation/controllers/admin-ai-config.controller";
import { InternalAIConfigController } from "./presentation/controllers/internal-ai-config.controller";
import { AdminAIConfigRoutes, AdminAIConfigRouteOptions } from "./presentation/routes/admin-ai-config.routes";
import { InternalAIConfigRoutes, InternalAIConfigRouteOptions } from "./presentation/routes/internal-ai-config.routes";

import {
  IAIProviderRepository,
  IAIModelRepository,
  IAICredentialRepository,
  IAIConfigVersionRepository,
  IAIAuditLogRepository,
} from "./domain/repositories/ai-config.repository.interfaces";
import {
  ISecretsStorageService,
  IProviderHealthChecker,
} from "./domain/services/ai-config.services.interfaces";

// ============================================================================
// Module Factory Dependencies & Interface
// ============================================================================

export interface AIConfigModuleDependencies {
  providerRepository?: IAIProviderRepository;
  modelRepository?: IAIModelRepository;
  credentialRepository?: IAICredentialRepository;
  configVersionRepository?: IAIConfigVersionRepository;
  auditLogRepository?: IAIAuditLogRepository;
  secretsStorageService?: ISecretsStorageService;
  providerHealthChecker?: IProviderHealthChecker;
  seeder?: () => Promise<void>;
  adminRouteOptions?: AdminAIConfigRouteOptions;
  internalRouteOptions?: InternalAIConfigRouteOptions;
}

export interface AIConfigModule {
  // Repositories & Services
  providerRepository: IAIProviderRepository;
  modelRepository: IAIModelRepository;
  credentialRepository: IAICredentialRepository;
  configVersionRepository: IAIConfigVersionRepository;
  auditLogRepository: IAIAuditLogRepository;
  secretsStorageService: ISecretsStorageService;
  providerHealthChecker: IProviderHealthChecker;

  // Use Cases
  manageProvidersUseCase: ManageProvidersUseCase;
  manageModelsUseCase: ManageModelsUseCase;
  manageCredentialsUseCase: ManageCredentialsUseCase;
  testCredentialUseCase: TestCredentialUseCase;
  manageConfigVersionUseCase: ManageConfigVersionUseCase;
  getPublishedInternalConfigUseCase: GetPublishedInternalConfigUseCase;

  // Controllers
  adminAIConfigController: AdminAIConfigController;
  internalAIConfigController: InternalAIConfigController;

  // Routers
  adminAIConfigRouter: ReturnType<typeof AdminAIConfigRoutes.prototype.router.use> extends never ? any : any;
  internalAIConfigRouter: ReturnType<typeof InternalAIConfigRoutes.prototype.router.use> extends never ? any : any;
}

export function createAIConfigModule(
  deps: AIConfigModuleDependencies = {}
): AIConfigModule {
  // 1. Repositories & Services
  const providerRepository = deps.providerRepository ?? new PrismaAIProviderRepository();
  const modelRepository = deps.modelRepository ?? new PrismaAIModelRepository();
  const credentialRepository = deps.credentialRepository ?? new PrismaAICredentialRepository();
  const configVersionRepository = deps.configVersionRepository ?? new PrismaAIConfigVersionRepository();
  const auditLogRepository = deps.auditLogRepository ?? new PrismaAIAuditLogRepository();
  const secretsStorageService = deps.secretsStorageService ?? new AesEncryptedSecretStorage();
  const providerHealthChecker = deps.providerHealthChecker ?? new ProviderConnectivityChecker();
  const seeder = deps.seeder ?? seedDefaultAIProviders;

  // 2. Application Use Cases
  const manageProvidersUseCase = new ManageProvidersUseCase(
    providerRepository,
    auditLogRepository,
    seeder
  );
  const manageModelsUseCase = new ManageModelsUseCase(
    modelRepository,
    providerRepository,
    auditLogRepository
  );
  const manageCredentialsUseCase = new ManageCredentialsUseCase(
    credentialRepository,
    providerRepository,
    secretsStorageService,
    auditLogRepository
  );
  const testCredentialUseCase = new TestCredentialUseCase(
    credentialRepository,
    providerRepository,
    secretsStorageService,
    providerHealthChecker
  );
  const manageConfigVersionUseCase = new ManageConfigVersionUseCase(
    configVersionRepository,
    auditLogRepository
  );
  const getPublishedInternalConfigUseCase = new GetPublishedInternalConfigUseCase(
    configVersionRepository,
    secretsStorageService
  );

  // 3. Presentation Controllers
  const adminAIConfigController = new AdminAIConfigController(
    manageProvidersUseCase,
    manageModelsUseCase,
    manageCredentialsUseCase,
    testCredentialUseCase,
    manageConfigVersionUseCase
  );
  const internalAIConfigController = new InternalAIConfigController(
    getPublishedInternalConfigUseCase
  );

  // 4. Presentation Routers
  const adminRoutes = new AdminAIConfigRoutes(adminAIConfigController, deps.adminRouteOptions);
  const internalRoutes = new InternalAIConfigRoutes(
    internalAIConfigController,
    deps.internalRouteOptions
  );

  return {
    providerRepository,
    modelRepository,
    credentialRepository,
    configVersionRepository,
    auditLogRepository,
    secretsStorageService,
    providerHealthChecker,
    manageProvidersUseCase,
    manageModelsUseCase,
    manageCredentialsUseCase,
    testCredentialUseCase,
    manageConfigVersionUseCase,
    getPublishedInternalConfigUseCase,
    adminAIConfigController,
    internalAIConfigController,
    adminAIConfigRouter: adminRoutes.router,
    internalAIConfigRouter: internalRoutes.router,
  };
}

// ============================================================================
// Singleton Default Exports (100% Backward Compatibility)
// ============================================================================

const defaultModule = createAIConfigModule();

export const {
  providerRepository: aiProviderRepository,
  modelRepository: aiModelRepository,
  credentialRepository: aiCredentialRepository,
  configVersionRepository: aiConfigVersionRepository,
  auditLogRepository: aiAuditLogRepository,
  secretsStorageService,
  providerHealthChecker,
  manageProvidersUseCase,
  manageModelsUseCase,
  manageCredentialsUseCase,
  testCredentialUseCase,
  manageConfigVersionUseCase,
  getPublishedInternalConfigUseCase,
  adminAIConfigController,
  internalAIConfigController,
  adminAIConfigRouter,
  internalAIConfigRouter,
} = defaultModule;

// ============================================================================
// Public Re-Exports
// ============================================================================

// Domain
export * from "./domain/entities/ai-config.entities";
export * from "./domain/repositories/ai-config.repository.interfaces";
export * from "./domain/services/ai-config.services.interfaces";
export * from "./domain/errors/ai-config.errors";
export * from "./domain/policies/ai-credential.policy";
export * from "./domain/policies/ai-config-version.policy";

// Application
export * from "./application/dtos/ai-config.dtos";
export * from "./application/use-cases/manage-providers.usecase";
export * from "./application/use-cases/manage-models.usecase";
export * from "./application/use-cases/manage-credentials.usecase";
export * from "./application/use-cases/test-credential.usecase";
export * from "./application/use-cases/manage-config-version.usecase";
export * from "./application/use-cases/get-published-internal-config.usecase";

// Infrastructure
export * from "./infrastructure/security/aes-encrypted-secret.storage";
export * from "./infrastructure/validation/provider-connectivity.checker";
export * from "./infrastructure/seed/default-ai-providers.seed";

// Presentation
export * from "./presentation/schemas/ai-config.schemas";
export * from "./presentation/controllers/admin-ai-config.controller";
export * from "./presentation/controllers/internal-ai-config.controller";
export * from "./presentation/routes/admin-ai-config.routes";
export * from "./presentation/routes/internal-ai-config.routes";

export default adminAIConfigRouter;
