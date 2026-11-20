import {
  IProviderHealthChecker,
  ProviderHealthTestResult,
} from "../../domain/services/ai-config.services.interfaces";

export interface IProviderTestStrategy {
  readonly providerSlug: string;
  canHandle(slug: string): boolean;
  test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult>;
}

export class GeminiConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "gemini";

  canHandle(slug: string): boolean {
    const s = slug.toLowerCase();
    return s.includes("gemini") || s.includes("google");
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const res = await fetch(url, { method: "GET", signal: AbortSignal.timeout(5000) });
    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      const text = await res.text();
      return {
        valid: false,
        provider: "gemini",
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: `Gemini API returned status ${res.status}: ${text.slice(0, 100)}`,
      };
    }

    return {
      valid: true,
      provider: "gemini",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: "Google Gemini connection verified successfully.",
    };
  }
}

export class DeepgramConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "deepgram";

  canHandle(slug: string): boolean {
    return slug.toLowerCase().includes("deepgram");
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const url = "https://api.deepgram.com/v1/projects";
    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Token ${apiKey}` },
      signal: AbortSignal.timeout(5000),
    });
    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      return {
        valid: false,
        provider: "deepgram",
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: `Deepgram API returned status ${res.status}`,
      };
    }

    return {
      valid: true,
      provider: "deepgram",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: "Deepgram STT connection verified successfully.",
    };
  }
}

export class ElevenLabsConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "elevenlabs";

  canHandle(slug: string): boolean {
    return slug.toLowerCase().includes("elevenlabs");
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const url = "https://api.elevenlabs.io/v1/user";
    const res = await fetch(url, {
      method: "GET",
      headers: { "xi-api-key": apiKey },
      signal: AbortSignal.timeout(5000),
    });
    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      return {
        valid: false,
        provider: "elevenlabs",
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: `ElevenLabs API returned status ${res.status}`,
      };
    }

    return {
      valid: true,
      provider: "elevenlabs",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: "ElevenLabs TTS connection verified successfully.",
    };
  }
}

export class OpenAIConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "openai";

  canHandle(slug: string): boolean {
    return slug.toLowerCase().includes("openai");
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const url = "https://api.openai.com/v1/models";
    const res = await fetch(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(5000),
    });
    const latencyMs = Date.now() - startTime;

    if (!res.ok) {
      return {
        valid: false,
        provider: "openai",
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: `OpenAI API returned status ${res.status}`,
      };
    }

    return {
      valid: true,
      provider: "openai",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: "OpenAI connection verified successfully.",
    };
  }
}

export class AnthropicConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "anthropic";

  canHandle(slug: string): boolean {
    return slug.toLowerCase().includes("anthropic");
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const latencyMs = Date.now() - startTime;
    if (!apiKey.startsWith("sk-ant-")) {
      return {
        valid: false,
        provider: "anthropic",
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: "Invalid Anthropic API key format",
      };
    }

    return {
      valid: true,
      provider: "anthropic",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: "Anthropic API key format verified.",
    };
  }
}

export class GenericConnectivityStrategy implements IProviderTestStrategy {
  readonly providerSlug = "generic";

  canHandle(_slug: string): boolean {
    return true; // Catch-all fallback strategy
  }

  async test(apiKey: string, startTime: number): Promise<ProviderHealthTestResult> {
    const latencyMs = Date.now() - startTime;
    const isValid = Boolean(apiKey && apiKey.trim().length >= 8);

    return {
      valid: isValid,
      provider: "generic",
      checkedAt: new Date().toISOString(),
      latencyMs,
      message: isValid
        ? "Provider credential format verified."
        : "Generic key must be at least 8 characters.",
    };
  }
}

export class ProviderConnectivityChecker implements IProviderHealthChecker {
  private strategies: IProviderTestStrategy[] = [];
  private fallbackStrategy: IProviderTestStrategy = new GenericConnectivityStrategy();

  constructor(customStrategies?: IProviderTestStrategy[]) {
    if (customStrategies && customStrategies.length > 0) {
      this.strategies = [...customStrategies];
    } else {
      this.strategies = [
        new GeminiConnectivityStrategy(),
        new DeepgramConnectivityStrategy(),
        new ElevenLabsConnectivityStrategy(),
        new OpenAIConnectivityStrategy(),
        new AnthropicConnectivityStrategy(),
      ];
    }
  }

  public registerStrategy(strategy: IProviderTestStrategy): void {
    const index = this.strategies.findIndex((s) => s.providerSlug === strategy.providerSlug);
    if (index >= 0) {
      this.strategies[index] = strategy;
    } else {
      this.strategies.unshift(strategy);
    }
  }

  public getStrategies(): ReadonlyArray<IProviderTestStrategy> {
    return [...this.strategies];
  }

  async testConnectivity(
    providerSlug: string,
    secretValue: string,
    _modelId?: string
  ): Promise<ProviderHealthTestResult> {
    const startTime = Date.now();

    try {
      const strategy =
        this.strategies.find((s) => s.canHandle(providerSlug)) || this.fallbackStrategy;

      const result = await strategy.test(secretValue, startTime);
      return {
        ...result,
        provider: providerSlug,
      };
    } catch (err: any) {
      const latencyMs = Date.now() - startTime;
      return {
        valid: false,
        provider: providerSlug,
        checkedAt: new Date().toISOString(),
        latencyMs,
        error: err.message || "Connectivity check failed",
      };
    }
  }
}
