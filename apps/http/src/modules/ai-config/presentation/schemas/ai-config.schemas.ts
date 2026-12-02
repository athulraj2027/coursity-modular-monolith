import { z } from "zod";

export const aiProviderTypeSchema = z.enum(["LLM", "STT", "TTS"]);
export const aiProviderStatusSchema = z.enum(["ACTIVE", "INACTIVE", "DEPRECATED"]);
export const aiCredentialStatusSchema = z.enum(["ACTIVE", "REVOKED", "EXPIRED"]);

export const aiAgentTypeSchema = z.enum([
  "SUPERVISOR",
  "INTERVIEW_PLANNER",
  "QUESTION_GENERATOR",
  "ANSWER_ANALYZER",
  "EVIDENCE_EXTRACTOR",
  "FOLLOW_UP",
  "DIFFICULTY_ADAPTER",
  "CONVERSATION_QUALITY",
  "EVALUATOR",
  "REPORT_GENERATOR",
  "FEEDBACK",
  "INTEGRITY",
]);

export const createAIProviderSchema = z.object({
  slug: z.string().min(2).max(50),
  name: z.string().min(2).max(100),
  type: aiProviderTypeSchema,
  status: aiProviderStatusSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const updateAIProviderSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  status: aiProviderStatusSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const createAIModelSchema = z.object({
  providerId: z.string().min(1, "Provider ID is required"),
  name: z.string().min(2).max(100),
  modelId: z.string().min(2).max(100),
  type: aiProviderTypeSchema.optional(),
  status: aiProviderStatusSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const updateAIModelSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  status: aiProviderStatusSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

export const createAICredentialSchema = z.object({
  providerId: z.string().min(1, "Provider ID is required"),
  name: z.string().min(2).max(100),
  apiKey: z.string().min(8, "API Key must be at least 8 characters"),
});

export const rotateAICredentialSchema = z.object({
  apiKey: z.string().min(8, "API Key must be at least 8 characters"),
  name: z.string().min(2).max(100).optional(),
});

export const agentFallbackInputSchema = z.object({
  priority: z.number().int().min(1),
  modelId: z.string().min(1),
  credentialId: z.string().min(1),
  temperature: z.number().min(0).max(2).optional(),
  customConfig: z.record(z.string(), z.any()).optional(),
});

export const agentConfigInputSchema = z.object({
  agentType: aiAgentTypeSchema,
  modelId: z.string().min(1),
  credentialId: z.string().min(1),
  enabled: z.boolean().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(128000).optional(),
  systemPrompt: z.string().optional(),
  customConfig: z.record(z.string(), z.any()).optional(),
  fallbacks: z.array(agentFallbackInputSchema).optional(),
});

export const saveDraftConfigSchema = z.object({
  name: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  agentConfigs: z.array(agentConfigInputSchema),
});

export const publishConfigSchema = z.object({
  versionId: z.string().min(1, "Version ID is required"),
});

export const rollbackConfigSchema = z.object({
  targetVersionId: z.string().min(1, "Target Version ID is required"),
});
