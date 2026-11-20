import { AppError } from "@/app/errors";

export class AIConfigError extends AppError {
  constructor(message: string, statusCode = 500) {
    super(message, statusCode, true);
    this.name = this.constructor.name;
  }
}

export class AIProviderNotFoundError extends AIConfigError {
  constructor(identifier: string) {
    super(`AI Provider "${identifier}" not found.`, 404);
    this.name = "AIProviderNotFoundError";
  }
}

export class DuplicateAIProviderSlugError extends AIConfigError {
  constructor(slug: string) {
    super(`AI Provider with slug "${slug}" already exists.`, 400);
    this.name = "DuplicateAIProviderSlugError";
  }
}

export class AIModelNotFoundError extends AIConfigError {
  constructor(identifier: string) {
    super(`AI Model "${identifier}" not found.`, 404);
    this.name = "AIModelNotFoundError";
  }
}

export class DuplicateAIModelError extends AIConfigError {
  constructor(modelId: string, providerName: string) {
    super(`Model "${modelId}" is already registered for provider "${providerName}".`, 400);
    this.name = "DuplicateAIModelError";
  }
}

export class AICredentialNotFoundError extends AIConfigError {
  constructor(identifier: string) {
    super(`AI Credential "${identifier}" not found.`, 404);
    this.name = "AICredentialNotFoundError";
  }
}

export class AICredentialRevokedError extends AIConfigError {
  constructor(identifier: string) {
    super(`Cannot test or use revoked credential "${identifier}".`, 400);
    this.name = "AICredentialRevokedError";
  }
}

export class InvalidAICredentialError extends AIConfigError {
  constructor(message: string) {
    super(message, 400);
    this.name = "InvalidAICredentialError";
  }
}

export class AIConfigVersionNotFoundError extends AIConfigError {
  constructor(identifier?: string) {
    super(
      identifier
        ? `AI Config Version "${identifier}" not found.`
        : "No published AI configuration found.",
      404
    );
    this.name = "AIConfigVersionNotFoundError";
  }
}

export class AIConfigAlreadyPublishedError extends AIConfigError {
  constructor(version: number) {
    super(`Config Version v${version} is already published.`, 400);
    this.name = "AIConfigAlreadyPublishedError";
  }
}
