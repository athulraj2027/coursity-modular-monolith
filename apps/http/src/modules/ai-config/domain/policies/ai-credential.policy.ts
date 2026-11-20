import { InvalidAICredentialError } from "../errors/ai-config.errors";

export class AICredentialPolicy {
  /**
   * Masks a raw secret API key, returning only the last four characters.
   */
  public static maskSecret(rawKey: string): string {
    const trimmed = (rawKey || "").trim();
    if (!trimmed) return "";
    return trimmed.length > 4 ? trimmed.slice(-4) : trimmed;
  }

  /**
   * Generates a deterministic namespace key for the encrypted secrets vault.
   */
  public static generateSecretReference(
    providerSlug: string,
    uniqueId: string = Math.random().toString(36).substring(2, 10)
  ): string {
    const normalizedSlug = (providerSlug || "provider").toLowerCase().trim();
    return `ai-interview/${normalizedSlug}/${uniqueId}`;
  }

  /**
   * Validates raw API key input before persistence or rotation.
   */
  public static validateRawKey(rawKey: unknown): string {
    if (typeof rawKey !== "string" || !rawKey.trim()) {
      throw new InvalidAICredentialError("API Key is required and cannot be empty.");
    }
    const trimmed = rawKey.trim();
    if (trimmed.length < 8) {
      throw new InvalidAICredentialError("API Key must be at least 8 characters in length.");
    }
    return trimmed;
  }

  /**
   * Checks whether a credential can be tested for connectivity.
   */
  public static canTestConnectivity(status: string): boolean {
    return status.toUpperCase() === "ACTIVE";
  }
}
