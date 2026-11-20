import { IdempotencyRecord, LockAcquisitionResult } from "../entities/idempotency.entity";

export interface AcquireLockParams {
    key: string;
    method: string;
    path: string;
    requestHash: string;
    userId?: string | null;
    ttlSeconds?: number;
    lockTimeoutSeconds?: number;
}

export interface SaveCompletedResponseParams {
    key: string;
    statusCode: number;
    responseBody: any;
    ttlSeconds?: number;
}

export interface IIdempotencyFingerprinter {
    generateRequestFingerprint(method: string, path: string, body: any, userId?: string | null): string;
}

export interface IIdempotencyReader {
    getRecord(key: string): Promise<IdempotencyRecord | null>;
}

export interface IIdempotencyLockManager {
    acquireLock(params: AcquireLockParams): Promise<LockAcquisitionResult>;
}

export interface IIdempotencyLifecycleService {
    saveCompletedResponse(params: SaveCompletedResponseParams): Promise<void>;
    markFailed(key: string): Promise<void>;
}

export interface IIdempotencyMiddlewareService
    extends IIdempotencyFingerprinter,
    IIdempotencyLockManager,
    IIdempotencyLifecycleService { }

export interface IIdempotencyService
    extends IIdempotencyMiddlewareService,
    IIdempotencyReader {
    generateRequestFingerprint(method: string, path: string, body: any, userId?: string | null): string;
    getRecord(key: string): Promise<IdempotencyRecord | null>;
    acquireLock(params: AcquireLockParams): Promise<LockAcquisitionResult>;
    saveCompletedResponse(params: SaveCompletedResponseParams): Promise<void>;
    markFailed(key: string): Promise<void>;
}

export abstract class IdempotencyServiceBase implements IIdempotencyService {
    abstract generateRequestFingerprint(method: string, path: string, body: any, userId?: string | null): string;
    abstract getRecord(key: string): Promise<IdempotencyRecord | null>;
    abstract acquireLock(params: AcquireLockParams): Promise<LockAcquisitionResult>;
    abstract saveCompletedResponse(params: SaveCompletedResponseParams): Promise<void>;
    abstract markFailed(key: string): Promise<void>;
}

export { IdempotencyServiceBase as IIdempotencyServiceClass };
export abstract class IIdempotencyServiceAbstract extends IdempotencyServiceBase { }
