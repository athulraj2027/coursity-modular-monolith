import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Domain Entities & Types
import {
  AIProviderEntity,
  AIModelEntity,
  AICredentialEntity,
  AIConfigVersionEntity,
  AIAuditLogEntity,
} from "../src/modules/ai-config/domain/entities/ai-config.entities";

// Domain Errors
import {
  AIConfigError,
  AIProviderNotFoundError,
  DuplicateAIProviderSlugError,
  AIModelNotFoundError,
  DuplicateAIModelError,
  AICredentialNotFoundError,
  AICredentialRevokedError,
  InvalidAICredentialError,
  AIConfigVersionNotFoundError,
  AIConfigAlreadyPublishedError,
} from "../src/modules/ai-config/domain/errors/ai-config.errors";

// Domain Policies
import { AICredentialPolicy } from "../src/modules/ai-config/domain/policies/ai-credential.policy";
import { AIConfigVersionPolicy } from "../src/modules/ai-config/domain/policies/ai-config-version.policy";

// Strategy Pattern for Connectivity
import {
  ProviderConnectivityChecker,
  IProviderTestStrategy,
  GeminiConnectivityStrategy,
  DeepgramConnectivityStrategy,
  ElevenLabsConnectivityStrategy,
  OpenAIConnectivityStrategy,
  AnthropicConnectivityStrategy,
  GenericConnectivityStrategy,
} from "../src/modules/ai-config/infrastructure/validation/provider-connectivity.checker";

// Repository Interfaces
import {
  IAIProviderRepository,
  IAIModelRepository,
  IAICredentialRepository,
  IAIConfigVersionRepository,
  IAIAuditLogRepository,
} from "../src/modules/ai-config/domain/repositories/ai-config.repository.interfaces";
import {
  ISecretsStorageService,
  IProviderHealthChecker,
  ProviderHealthTestResult,
} from "../src/modules/ai-config/domain/services/ai-config.services.interfaces";

// Application Use Cases & DTOs
import { ManageProvidersUseCase } from "../src/modules/ai-config/application/use-cases/manage-providers.usecase";
import { ManageModelsUseCase } from "../src/modules/ai-config/application/use-cases/manage-models.usecase";
import { ManageCredentialsUseCase } from "../src/modules/ai-config/application/use-cases/manage-credentials.usecase";
import { TestCredentialUseCase } from "../src/modules/ai-config/application/use-cases/test-credential.usecase";
import { ManageConfigVersionUseCase } from "../src/modules/ai-config/application/use-cases/manage-config-version.usecase";
import { GetPublishedInternalConfigUseCase } from "../src/modules/ai-config/application/use-cases/get-published-internal-config.usecase";

// Presentation Schemas
import {
  createAIProviderSchema,
  updateAIProviderSchema,
  createAIModelSchema,
  createAICredentialSchema,
  saveDraftConfigSchema,
  publishConfigSchema,
} from "../src/modules/ai-config/presentation/schemas/ai-config.schemas";

// Module Factory
import { createAIConfigModule } from "../src/modules/ai-config";

// Base AppError
import { AppError } from "../src/app/errors/app.error";

// ============================================================================
// In-Memory Test Doubles (Clean Architecture Mocks)
// ============================================================================

class InMemoryProviderRepo implements IAIProviderRepository {
  public providers = new Map<string, AIProviderEntity>();

  async findById(id: string) {
    return this.providers.get(id) || null;
  }
  async findBySlug(slug: string) {
    for (const p of this.providers.values()) {
      if (p.slug === slug) return p;
    }
    return null;
  }
  async findAll() {
    return Array.from(this.providers.values());
  }
  async create(data: any) {
    const entity: AIProviderEntity = {
      ...data,
      id: `prov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.providers.set(entity.id, entity);
    return entity;
  }
  async update(id: string, data: any) {
    const existing = this.providers.get(id);
    if (!existing) throw new Error("Provider not found");
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.providers.set(id, updated);
    return updated;
  }
}

class InMemoryModelRepo implements IAIModelRepository {
  public models = new Map<string, AIModelEntity>();

  async findById(id: string) {
    return this.models.get(id) || null;
  }
  async findByProviderAndModelId(providerId: string, modelId: string) {
    for (const m of this.models.values()) {
      if (m.providerId === providerId && m.modelId === modelId) return m;
    }
    return null;
  }
  async findAll(filters?: { providerId?: string }) {
    let list = Array.from(this.models.values());
    if (filters?.providerId) {
      list = list.filter((m) => m.providerId === filters.providerId);
    }
    return list;
  }
  async create(data: any) {
    const entity: AIModelEntity = {
      ...data,
      id: `model-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.models.set(entity.id, entity);
    return entity;
  }
  async update(id: string, data: any) {
    const existing = this.models.get(id);
    if (!existing) throw new Error("Model not found");
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.models.set(id, updated);
    return updated;
  }
}

class InMemoryCredentialRepo implements IAICredentialRepository {
  public credentials = new Map<string, AICredentialEntity>();

  async findById(id: string) {
    return this.credentials.get(id) || null;
  }
  async findBySecretReference(ref: string) {
    for (const c of this.credentials.values()) {
      if (c.secretReference === ref) return c;
    }
    return null;
  }
  async findAll(providerId?: string) {
    let list = Array.from(this.credentials.values());
    if (providerId) {
      list = list.filter((c) => c.providerId === providerId);
    }
    return list;
  }
  async create(data: any) {
    const entity: AICredentialEntity = {
      ...data,
      id: `cred-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.credentials.set(entity.id, entity);
    return entity;
  }
  async update(id: string, data: any) {
    const existing = this.credentials.get(id);
    if (!existing) throw new Error("Credential not found");
    const updated = { ...existing, ...data, updatedAt: new Date() };
    this.credentials.set(id, updated);
    return updated;
  }
  async delete(id: string) {
    this.credentials.delete(id);
  }
}

class InMemoryConfigVersionRepo implements IAIConfigVersionRepository {
  public versions = new Map<string, AIConfigVersionEntity>();
  private nextVersion = 1;

  async findById(id: string) {
    return this.versions.get(id) || null;
  }
  async findByVersion(v: number) {
    for (const ver of this.versions.values()) {
      if (ver.version === v) return ver;
    }
    return null;
  }
  async findPublished() {
    for (const ver of this.versions.values()) {
      if (ver.status === "PUBLISHED") return ver;
    }
    return null;
  }
  async findDraft() {
    for (const ver of this.versions.values()) {
      if (ver.status === "DRAFT") return ver;
    }
    return null;
  }
  async findAll() {
    return Array.from(this.versions.values());
  }
  async getNextVersionNumber() {
    return this.nextVersion;
  }
  async createVersion(data: any) {
    const entity: AIConfigVersionEntity = {
      ...data,
      id: `ver-${this.nextVersion}`,
      agentConfigs: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.versions.set(entity.id, entity);
    this.nextVersion++;
    return entity;
  }
  async saveDraftAgentConfigs(versionId: string, configs: any[]) {
    const draft = this.versions.get(versionId);
    if (!draft) throw new Error("Draft not found");
    draft.agentConfigs = configs.map((c) => ({
      ...c,
      id: `ag-${c.agentType}`,
      versionId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    return draft;
  }
  async publishVersion(versionId: string, adminUserId: string) {
    const target = this.versions.get(versionId);
    if (!target) throw new Error("Version not found");
    for (const ver of this.versions.values()) {
      if (ver.status === "PUBLISHED") {
        ver.status = "ARCHIVED";
        ver.archivedAt = new Date();
      }
    }
    target.status = "PUBLISHED";
    target.publishedAt = new Date();
    target.publishedBy = adminUserId;
    return target;
  }
  async rollbackToVersion(targetVersionId: string, adminUserId: string) {
    const target = this.versions.get(targetVersionId);
    if (!target) throw new Error("Target version not found");
    for (const ver of this.versions.values()) {
      if (ver.status === "PUBLISHED") {
        ver.status = "ARCHIVED";
      }
    }
    const rolledBack: AIConfigVersionEntity = {
      ...target,
      id: `ver-${this.nextVersion++}`,
      version: this.nextVersion - 1,
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedBy: adminUserId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.versions.set(rolledBack.id, rolledBack);
    return rolledBack;
  }
}

class InMemoryAuditLogRepo implements IAIAuditLogRepository {
  public logs: AIAuditLogEntity[] = [];

  async create(data: any) {
    const entity: AIAuditLogEntity = {
      ...data,
      id: `audit-${Date.now()}`,
      createdAt: new Date(),
    };
    this.logs.push(entity);
    return entity;
  }
  async findAll(limit = 50) {
    return this.logs.slice(-limit);
  }
}

class InMemorySecretsStorage implements ISecretsStorageService {
  public vault = new Map<string, string>();

  async storeSecret(ref: string, val: string) {
    this.vault.set(ref, val);
  }
  async getSecret(ref: string) {
    return this.vault.get(ref) || null;
  }
  async deleteSecret(ref: string) {
    return this.vault.delete(ref);
  }
}

// ============================================================================
// AI-Config Clean Architecture & SOLID Test Suite
// ============================================================================

describe("AI-Config Module: Clean Architecture & SOLID Principles Suite", () => {
  describe("1. Pure Domain Policies (SRP & Invariant Rules)", () => {
    it("AICredentialPolicy: should mask secret properly to lastFour characters", () => {
      assert.equal(AICredentialPolicy.maskSecret("AIzaSyD-1234567890abcdef"), "cdef");
      assert.equal(AICredentialPolicy.maskSecret("123"), "123");
      assert.equal(AICredentialPolicy.maskSecret(""), "");
    });

    it("AICredentialPolicy: should generate deterministic vault secret references", () => {
      const ref = AICredentialPolicy.generateSecretReference("gemini", "uuid-123");
      assert.equal(ref, "ai-interview/gemini/uuid-123");
    });

    it("AICredentialPolicy: should validate raw keys and reject empty or short inputs", () => {
      assert.throws(
        () => AICredentialPolicy.validateRawKey(""),
        (err: any) => err instanceof InvalidAICredentialError
      );
      assert.throws(
        () => AICredentialPolicy.validateRawKey("short"),
        (err: any) => err instanceof InvalidAICredentialError
      );
      const valid = AICredentialPolicy.validateRawKey("AIzaSyValidApiKey123");
      assert.equal(valid, "AIzaSyValidApiKey123");
    });

    it("AICredentialPolicy: should allow connectivity testing only on ACTIVE credentials", () => {
      assert.equal(AICredentialPolicy.canTestConnectivity("ACTIVE"), true);
      assert.equal(AICredentialPolicy.canTestConnectivity("active"), true);
      assert.equal(AICredentialPolicy.canTestConnectivity("REVOKED"), false);
      assert.equal(AICredentialPolicy.canTestConnectivity("EXPIRED"), false);
    });

    it("AIConfigVersionPolicy: should prevent publishing already published version", () => {
      assert.throws(
        () => AIConfigVersionPolicy.assertCanPublish("PUBLISHED", 2),
        (err: any) => err instanceof AIConfigAlreadyPublishedError && err.statusCode === 400
      );
      assert.doesNotThrow(() => AIConfigVersionPolicy.assertCanPublish("DRAFT", 2));
    });

    it("AIConfigVersionPolicy: should clamp temperature and maxTokens accurately", () => {
      assert.equal(AIConfigVersionPolicy.clampTemperature(2.5), 2.0);
      assert.equal(AIConfigVersionPolicy.clampTemperature(-0.5), 0.0);
      assert.equal(AIConfigVersionPolicy.clampTemperature(0.7), 0.7);

      assert.equal(AIConfigVersionPolicy.clampMaxTokens(200000), 128000);
      assert.equal(AIConfigVersionPolicy.clampMaxTokens(0, 1024), 1024);
      assert.equal(AIConfigVersionPolicy.clampMaxTokens(4096), 4096);
    });

    it("AIConfigVersionPolicy: should reject duplicate agent types or duplicate fallback priorities", () => {
      assert.throws(
        () =>
          AIConfigVersionPolicy.validateAgentMatrix([
            { agentType: "SUPERVISOR" },
            { agentType: "SUPERVISOR" },
          ]),
        (err: any) => err instanceof InvalidAICredentialError
      );

      assert.throws(
        () =>
          AIConfigVersionPolicy.validateAgentMatrix([
            {
              agentType: "SUPERVISOR",
              fallbacks: [{ priority: 1 }, { priority: 1 }],
            },
          ]),
        (err: any) => err instanceof InvalidAICredentialError
      );
    });
  });

  describe("2. Domain Errors Hierarchy (LSP & AppError Compliance)", () => {
    it("should ensure all domain errors inherit from AppError and Error with correct names and codes", () => {
      const errors = [
        new AIConfigError("Base AI error", 500),
        new AIProviderNotFoundError("gemini"),
        new DuplicateAIProviderSlugError("gemini"),
        new AIModelNotFoundError("gpt-4o"),
        new DuplicateAIModelError("gpt-4o", "OpenAI"),
        new AICredentialNotFoundError("cred-1"),
        new AICredentialRevokedError("cred-1"),
        new InvalidAICredentialError("Bad key"),
        new AIConfigVersionNotFoundError("v1"),
        new AIConfigAlreadyPublishedError(1),
      ];

      for (const err of errors) {
        assert.ok(err instanceof Error);
        assert.ok(err instanceof AppError);
        assert.ok(err instanceof AIConfigError);
        assert.equal(typeof err.name, "string");
        assert.equal(err.name, err.constructor.name);
        assert.equal(err.isOperational, true);
        assert.ok(err.statusCode >= 400 && err.statusCode < 600);
      }
    });

    it("should assign correct HTTP status codes to specific domain errors", () => {
      assert.equal(new AIProviderNotFoundError("id").statusCode, 404);
      assert.equal(new AIModelNotFoundError("id").statusCode, 404);
      assert.equal(new AICredentialNotFoundError("id").statusCode, 404);
      assert.equal(new AIConfigVersionNotFoundError("id").statusCode, 404);
      assert.equal(new DuplicateAIProviderSlugError("slug").statusCode, 400);
      assert.equal(new DuplicateAIModelError("m", "p").statusCode, 400);
      assert.equal(new AICredentialRevokedError("id").statusCode, 400);
      assert.equal(new InvalidAICredentialError("bad").statusCode, 400);
      assert.equal(new AIConfigAlreadyPublishedError(1).statusCode, 400);
    });
  });

  describe("3. Open/Closed Strategy Pattern for Provider Connectivity (OCP)", () => {
    it("default strategies should identify their respective providers correctly", () => {
      const gemini = new GeminiConnectivityStrategy();
      assert.equal(gemini.canHandle("gemini"), true);
      assert.equal(gemini.canHandle("google-ai"), true);
      assert.equal(gemini.canHandle("openai"), false);

      const deepgram = new DeepgramConnectivityStrategy();
      assert.equal(deepgram.canHandle("deepgram-stt"), true);

      const elevenlabs = new ElevenLabsConnectivityStrategy();
      assert.equal(elevenlabs.canHandle("elevenlabs-voice"), true);

      const openai = new OpenAIConnectivityStrategy();
      assert.equal(openai.canHandle("openai"), true);

      const anthropic = new AnthropicConnectivityStrategy();
      assert.equal(anthropic.canHandle("anthropic"), true);

      const generic = new GenericConnectivityStrategy();
      assert.equal(generic.canHandle("custom-provider"), true);
    });

    it("should dynamically allow registering new strategies without modifying existing classes", async () => {
      class MockGroqStrategy implements IProviderTestStrategy {
        readonly providerSlug = "groq";
        canHandle(slug: string) {
          return slug.toLowerCase().includes("groq");
        }
        async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
          return {
            valid: apiKey.startsWith("gsk_"),
            provider: "groq",
            checkedAt: new Date().toISOString(),
            latencyMs: Date.now() - startTime,
            message: "Groq connection verified via custom strategy.",
          };
        }
      }

      const checker = new ProviderConnectivityChecker();
      checker.registerStrategy(new MockGroqStrategy());

      const resultValid = await checker.testConnectivity("groq", "gsk_1234567890abcdef");
      assert.equal(resultValid.valid, true);
      assert.equal(resultValid.provider, "groq");
      assert.ok(resultValid.message?.includes("custom strategy"));

      const resultInvalid = await checker.testConnectivity("groq", "invalid_key");
      assert.equal(resultInvalid.valid, false);
    });
  });

  describe("4. Application Use Cases & Interface Segregation (ISP & DIP)", () => {
    it("ManageProvidersUseCase should query, create, and update providers using injected repo and seeder", async () => {
      const providerRepo = new InMemoryProviderRepo();
      const auditRepo = new InMemoryAuditLogRepo();
      let seederCalled = false;

      const usecase = new ManageProvidersUseCase(
        providerRepo,
        auditRepo,
        async () => {
          seederCalled = true;
          await providerRepo.create({
            slug: "gemini",
            name: "Google Gemini",
            type: "LLM",
            status: "ACTIVE",
          });
        }
      );

      // Trigger seeder on empty
      const initialList = await usecase.listProviders();
      assert.equal(seederCalled, true);
      assert.equal(initialList.length, 1);

      // Create new provider
      const created = await usecase.createProvider(
        { slug: "openai", name: "OpenAI", type: "LLM" },
        "admin-user-1"
      );
      assert.equal(created.slug, "openai");
      assert.equal(auditRepo.logs.length, 1);

      // Reject duplicate slug with domain error
      await assert.rejects(
        () => usecase.createProvider({ slug: "openai", name: "OpenAI 2", type: "LLM" }, "admin"),
        (err: any) => err instanceof DuplicateAIProviderSlugError
      );

      // Update provider
      const updated = await usecase.updateProvider(created.id, { name: "OpenAI Global" }, "admin");
      assert.equal(updated.name, "OpenAI Global");
    });

    it("ManageModelsUseCase should enforce unique provider models and validate inputs", async () => {
      const providerRepo = new InMemoryProviderRepo();
      const modelRepo = new InMemoryModelRepo();
      const auditRepo = new InMemoryAuditLogRepo();

      const provider = await providerRepo.create({
        slug: "openai",
        name: "OpenAI",
        type: "LLM",
        status: "ACTIVE",
      });

      const usecase = new ManageModelsUseCase(modelRepo, providerRepo, auditRepo);

      const model = await usecase.createModel(
        { providerId: provider.id, name: "GPT-4o", modelId: "gpt-4o", type: "LLM" },
        "admin"
      );
      assert.equal(model.name, "GPT-4o");

      // Reject duplicate modelId for same provider
      await assert.rejects(
        () =>
          usecase.createModel(
            { providerId: provider.id, name: "GPT-4o Copy", modelId: "gpt-4o", type: "LLM" },
            "admin"
          ),
        (err: any) => err instanceof DuplicateAIModelError
      );

      // Reject model creation for non-existent provider
      await assert.rejects(
        () =>
          usecase.createModel(
            { providerId: "ghost-prov", name: "Claude", modelId: "claude", type: "LLM" },
            "admin"
          ),
        (err: any) => err instanceof AIProviderNotFoundError
      );
    });

    it("ManageCredentialsUseCase should encrypt secrets, mask lastFour, and rotate cleanly", async () => {
      const providerRepo = new InMemoryProviderRepo();
      const credRepo = new InMemoryCredentialRepo();
      const auditRepo = new InMemoryAuditLogRepo();
      const secretsVault = new InMemorySecretsStorage();

      const provider = await providerRepo.create({
        slug: "gemini",
        name: "Google Gemini",
        type: "LLM",
        status: "ACTIVE",
      });

      const usecase = new ManageCredentialsUseCase(
        credRepo,
        providerRepo,
        secretsVault,
        auditRepo
      );

      const created = await usecase.createCredential(
        { providerId: provider.id, name: "Gemini Primary Key", apiKey: "AIzaSySecretApiKey1234" },
        "admin"
      );

      assert.equal(created.name, "Gemini Primary Key");
      assert.equal(created.lastFour, "1234");
      assert.equal(secretsVault.vault.size, 1);

      // Rotate credential
      const rotated = await usecase.rotateCredential(
        created.id,
        { apiKey: "AIzaSyBrandNewKey5678" },
        "admin"
      );
      assert.equal(rotated.lastFour, "5678");

      // Revoke credential
      const revoked = await usecase.revokeCredential(created.id, "admin");
      assert.equal(revoked.success, true);
      const storedCred = await credRepo.findById(created.id);
      assert.equal(storedCred?.status, "REVOKED");
      assert.equal(secretsVault.vault.size, 0); // Purged from vault
    });

    it("TestCredentialUseCase should reject revoked credentials and execute health checks", async () => {
      const providerRepo = new InMemoryProviderRepo();
      const credRepo = new InMemoryCredentialRepo();
      const secretsVault = new InMemorySecretsStorage();

      const provider = await providerRepo.create({
        slug: "gemini",
        name: "Google Gemini",
        type: "LLM",
        status: "ACTIVE",
      });

      const cred = await credRepo.create({
        providerId: provider.id,
        name: "Gemini Test Key",
        secretReference: "ai-interview/gemini/ref-1",
        lastFour: "1234",
        status: "ACTIVE",
      });

      await secretsVault.storeSecret("ai-interview/gemini/ref-1", "AIzaSyMockValidSecretKey123");

      class MockHealthChecker implements IProviderHealthChecker {
        async testConnectivity(): Promise<ProviderHealthTestResult> {
          return {
            valid: true,
            provider: "gemini",
            checkedAt: new Date().toISOString(),
            latencyMs: 42,
            message: "Connection OK",
          };
        }
      }

      const usecase = new TestCredentialUseCase(
        credRepo,
        providerRepo,
        secretsVault,
        new MockHealthChecker()
      );

      const result = await usecase.testCredentialById(cred.id);
      assert.equal(result.valid, true);
      assert.equal(result.latencyMs, 42);

      // Revoked credentials should throw AICredentialRevokedError
      await credRepo.update(cred.id, { status: "REVOKED" });
      await assert.rejects(
        () => usecase.testCredentialById(cred.id),
        (err: any) => err instanceof AICredentialRevokedError
      );
    });

    it("ManageConfigVersionUseCase & GetPublishedInternalConfigUseCase should manage version lifecycle", async () => {
      const versionRepo = new InMemoryConfigVersionRepo();
      const auditRepo = new InMemoryAuditLogRepo();
      const secretsVault = new InMemorySecretsStorage();

      const versionUsecase = new ManageConfigVersionUseCase(versionRepo, auditRepo);
      const internalConfigUsecase = new GetPublishedInternalConfigUseCase(
        versionRepo,
        secretsVault
      );

      // Save draft
      const draft = await versionUsecase.saveDraft(
        {
          name: "Sprint 1 Config",
          agentConfigs: [
            {
              agentType: "SUPERVISOR",
              modelId: "gpt-4o",
              credentialId: "cred-1",
              enabled: true,
              temperature: 0.7,
            },
          ],
        },
        "admin"
      );
      assert.equal(draft.status, "DRAFT");
      assert.equal(draft.agentConfigs?.length, 1);

      // Publish draft
      const published = await versionUsecase.publish(draft.id, "admin");
      assert.equal(published.status, "PUBLISHED");

      // Verify internal microservice payload
      const internalConfig = await internalConfigUsecase.execute();
      assert.equal(internalConfig.version, published.version);
      assert.ok(internalConfig.agents["SUPERVISOR"]);
      assert.equal(internalConfig.agents["SUPERVISOR"].enabled, true);

      // Rollback to prior version
      const rolledBack = await versionUsecase.rollback(published.id, "admin");
      assert.equal(rolledBack.status, "PUBLISHED");
    });
  });

  describe("5. Presentation Validation Schemas (SRP)", () => {
    it("should validate createAIProviderSchema", () => {
      const valid = createAIProviderSchema.safeParse({
        slug: "gemini",
        name: "Google Gemini",
        type: "LLM",
      });
      assert.equal(valid.success, true);

      const invalid = createAIProviderSchema.safeParse({
        slug: "g", // too short
        name: "",
        type: "INVALID_TYPE",
      });
      assert.equal(invalid.success, false);
    });

    it("should validate createAIModelSchema", () => {
      const valid = createAIModelSchema.safeParse({
        providerId: "prov-123",
        name: "Gemini 1.5 Flash",
        modelId: "gemini-1.5-flash",
        type: "LLM",
      });
      assert.equal(valid.success, true);

      const invalid = createAIModelSchema.safeParse({
        providerId: "",
        name: "",
        modelId: "",
      });
      assert.equal(invalid.success, false);
    });

    it("should validate createAICredentialSchema", () => {
      const valid = createAICredentialSchema.safeParse({
        providerId: "prov-123",
        name: "Production Gemini Key",
        apiKey: "AIzaSyD-1234567890abcdef",
      });
      assert.equal(valid.success, true);

      const invalid = createAICredentialSchema.safeParse({
        providerId: "prov-123",
        name: "Key",
        apiKey: "short", // less than 8 characters
      });
      assert.equal(invalid.success, false);
    });

    it("should validate saveDraftConfigSchema", () => {
      const valid = saveDraftConfigSchema.safeParse({
        name: "Draft 1",
        agentConfigs: [
          {
            agentType: "SUPERVISOR",
            modelId: "gpt-4o",
            credentialId: "cred-1",
            temperature: 0.5,
          },
        ],
      });
      assert.equal(valid.success, true);

      const invalid = saveDraftConfigSchema.safeParse({
        agentConfigs: [
          {
            agentType: "NON_EXISTENT_AGENT",
            modelId: "",
            credentialId: "",
          },
        ],
      });
      assert.equal(invalid.success, false);
    });
  });

  describe("6. Module Factory (createAIConfigModule) (DIP)", () => {
    it("should construct completely decoupled module with in-memory dependencies", () => {
      const providerRepo = new InMemoryProviderRepo();
      const modelRepo = new InMemoryModelRepo();
      const credRepo = new InMemoryCredentialRepo();
      const versionRepo = new InMemoryConfigVersionRepo();
      const auditRepo = new InMemoryAuditLogRepo();
      const secretsVault = new InMemorySecretsStorage();

      const aiConfigModule = createAIConfigModule({
        providerRepository: providerRepo,
        modelRepository: modelRepo,
        credentialRepository: credRepo,
        configVersionRepository: versionRepo,
        auditLogRepository: auditRepo,
        secretsStorageService: secretsVault,
      });

      assert.ok(aiConfigModule);
      assert.ok(aiConfigModule.adminAIConfigRouter);
      assert.ok(aiConfigModule.internalAIConfigRouter);
      assert.ok(aiConfigModule.adminAIConfigController);
      assert.ok(aiConfigModule.internalAIConfigController);
      assert.ok(aiConfigModule.manageProvidersUseCase);
      assert.ok(aiConfigModule.manageModelsUseCase);
      assert.ok(aiConfigModule.manageCredentialsUseCase);
      assert.ok(aiConfigModule.testCredentialUseCase);
      assert.ok(aiConfigModule.manageConfigVersionUseCase);
      assert.ok(aiConfigModule.getPublishedInternalConfigUseCase);
    });
  });
});
