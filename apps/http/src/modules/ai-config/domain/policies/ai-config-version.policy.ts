import {
  AIConfigAlreadyPublishedError,
  InvalidAICredentialError,
} from "../errors/ai-config.errors";

export class AIConfigVersionPolicy {
  /**
   * Enforces version state transition rules for publishing.
   */
  public static assertCanPublish(currentStatus: string, versionNumber: number): void {
    if (currentStatus === "PUBLISHED") {
      throw new AIConfigAlreadyPublishedError(versionNumber);
    }
  }

  /**
   * Sanitizes temperature parameters to bounded float between 0.0 and 2.0.
   */
  public static clampTemperature(temp?: number | null, fallback = 0.7): number {
    if (temp === undefined || temp === null || Number.isNaN(temp)) return fallback;
    return Math.max(0.0, Math.min(2.0, temp));
  }

  /**
   * Sanitizes maximum output token limits.
   */
  public static clampMaxTokens(tokens?: number | null, fallback = 2048): number {
    if (!tokens || Number.isNaN(tokens) || tokens <= 0) return fallback;
    return Math.min(128000, Math.max(1, Math.floor(tokens)));
  }

  /**
   * Validates an agent configuration matrix for uniqueness of agent types and valid priorities.
   */
  public static validateAgentMatrix(
    agentConfigs: Array<{ agentType: string; fallbacks?: Array<{ priority: number }> }>
  ): void {
    const seen = new Set<string>();

    for (const config of agentConfigs) {
      if (seen.has(config.agentType)) {
        throw new InvalidAICredentialError(
          `Duplicate agent type "${config.agentType}" found in configuration draft.`
        );
      }
      seen.add(config.agentType);

      if (config.fallbacks && config.fallbacks.length > 0) {
        const prioritySeen = new Set<number>();
        for (const fb of config.fallbacks) {
          if (prioritySeen.has(fb.priority)) {
            throw new InvalidAICredentialError(
              `Duplicate fallback priority "${fb.priority}" in agent "${config.agentType}".`
            );
          }
          prioritySeen.add(fb.priority);
        }
      }
    }
  }
}
