import {
  IAICredentialRepository,
  IAIProviderRepository,
} from "../../domain/repositories/ai-config.repository.interfaces";
import {
  ISecretsStorageService,
  IProviderHealthChecker,
  ProviderHealthTestResult,
} from "../../domain/services/ai-config.services.interfaces";
import {
  AICredentialNotFoundError,
  AICredentialRevokedError,
  AIProviderNotFoundError,
} from "../../domain/errors/ai-config.errors";
import { AICredentialPolicy } from "../../domain/policies/ai-credential.policy";

export class TestCredentialUseCase {
  constructor(
    private readonly credentialRepo: IAICredentialRepository,
    private readonly providerRepo: IAIProviderRepository,
    private readonly secretsStorage: ISecretsStorageService,
    private readonly healthChecker: IProviderHealthChecker
  ) {}

  async testCredentialById(credentialId: string): Promise<ProviderHealthTestResult> {
    const credential = await this.credentialRepo.findById(credentialId);
    if (!credential) {
      throw new AICredentialNotFoundError(credentialId);
    }

    if (!AICredentialPolicy.canTestConnectivity(credential.status)) {
      throw new AICredentialRevokedError(credentialId);
    }

    const provider = await this.providerRepo.findById(credential.providerId);
    if (!provider) {
      throw new AIProviderNotFoundError(credential.providerId);
    }

    // 1. Fetch secret value from vault
    const secretValue = await this.secretsStorage.getSecret(credential.secretReference);
    if (!secretValue) {
      return {
        valid: false,
        provider: provider.slug,
        checkedAt: new Date().toISOString(),
        latencyMs: 0,
        error: "Secret payload missing from secure vault.",
      };
    }

    // 2. Perform test via Strategy Pattern
    const result = await this.healthChecker.testConnectivity(provider.slug, secretValue);

    // 3. Update credential test stats in database
    await this.credentialRepo.update(credentialId, {
      lastTestedAt: new Date(),
      lastTestStatus: result.valid ? "SUCCESS" : "FAILED",
      lastTestLatency: result.latencyMs,
    });

    return result;
  }
}
