import {
  AIProviderEntity,
  AIModelEntity,
  AICredentialEntity,
  AIConfigVersionEntity,
  AIAuditLogEntity,
} from "../entities/ai-config.entities";

// ============================================================================
// 1. AI Provider Repository Interfaces (ISP)
// ============================================================================

export interface IAIProviderQueryRepository {
  findById(id: string): Promise<AIProviderEntity | null>;
  findBySlug(slug: string): Promise<AIProviderEntity | null>;
  findAll(): Promise<AIProviderEntity[]>;
}

export interface IAIProviderMutationRepository {
  create(data: Omit<AIProviderEntity, "id" | "createdAt" | "updatedAt">): Promise<AIProviderEntity>;
  update(id: string, data: Partial<AIProviderEntity>): Promise<AIProviderEntity>;
}

export interface IAIProviderRepository
  extends IAIProviderQueryRepository,
    IAIProviderMutationRepository {}

// ============================================================================
// 2. AI Model Repository Interfaces (ISP)
// ============================================================================

export interface IAIModelQueryRepository {
  findById(id: string): Promise<AIModelEntity | null>;
  findByProviderAndModelId(providerId: string, modelId: string): Promise<AIModelEntity | null>;
  findAll(filters?: { providerId?: string; type?: string }): Promise<AIModelEntity[]>;
}

export interface IAIModelMutationRepository {
  create(data: Omit<AIModelEntity, "id" | "createdAt" | "updatedAt">): Promise<AIModelEntity>;
  update(id: string, data: Partial<AIModelEntity>): Promise<AIModelEntity>;
}

export interface IAIModelRepository
  extends IAIModelQueryRepository,
    IAIModelMutationRepository {}

// ============================================================================
// 3. AI Credential Repository Interfaces (ISP)
// ============================================================================

export interface IAICredentialQueryRepository {
  findById(id: string): Promise<AICredentialEntity | null>;
  findBySecretReference(ref: string): Promise<AICredentialEntity | null>;
  findAll(providerId?: string): Promise<AICredentialEntity[]>;
}

export interface IAICredentialMutationRepository {
  create(data: Omit<AICredentialEntity, "id" | "createdAt" | "updatedAt">): Promise<AICredentialEntity>;
  update(id: string, data: Partial<AICredentialEntity>): Promise<AICredentialEntity>;
  delete(id: string): Promise<void>;
}

export interface IAICredentialRepository
  extends IAICredentialQueryRepository,
    IAICredentialMutationRepository {}

// ============================================================================
// 4. AI Configuration Version Repository Interfaces (ISP)
// ============================================================================

export interface IAIConfigVersionQueryRepository {
  findById(id: string): Promise<AIConfigVersionEntity | null>;
  findByVersion(version: number): Promise<AIConfigVersionEntity | null>;
  findPublished(): Promise<AIConfigVersionEntity | null>;
  findDraft(): Promise<AIConfigVersionEntity | null>;
  findAll(): Promise<AIConfigVersionEntity[]>;
  getNextVersionNumber(): Promise<number>;
}

export interface IAIConfigVersionMutationRepository {
  createVersion(data: {
    version: number;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    name?: string;
    description?: string;
    publishedBy?: string;
  }): Promise<AIConfigVersionEntity>;

  saveDraftAgentConfigs(
    versionId: string,
    configs: Array<{
      agentType: string;
      modelId: string;
      credentialId: string;
      enabled?: boolean;
      temperature?: number;
      maxTokens?: number;
      systemPrompt?: string;
      customConfig?: Record<string, any>;
      fallbacks?: Array<{
        priority: number;
        modelId: string;
        credentialId: string;
        temperature?: number;
        customConfig?: Record<string, any>;
      }>;
    }>
  ): Promise<AIConfigVersionEntity>;

  publishVersion(versionId: string, adminUserId: string): Promise<AIConfigVersionEntity>;
  rollbackToVersion(targetVersionId: string, adminUserId: string): Promise<AIConfigVersionEntity>;
}

export interface IAIConfigVersionRepository
  extends IAIConfigVersionQueryRepository,
    IAIConfigVersionMutationRepository {}

// ============================================================================
// 5. AI Audit Log Repository Interfaces (ISP)
// ============================================================================

export interface IAIAuditLogQueryRepository {
  findAll(limit?: number): Promise<AIAuditLogEntity[]>;
}

export interface IAIAuditLogMutationRepository {
  create(data: Omit<AIAuditLogEntity, "id" | "createdAt">): Promise<AIAuditLogEntity>;
}

export interface IAIAuditLogRepository
  extends IAIAuditLogQueryRepository,
    IAIAuditLogMutationRepository {}
