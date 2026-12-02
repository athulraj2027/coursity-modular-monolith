import { STATUS_CODES } from "../config/status";
import { AppError } from "./app.error";

export class BadRequestError extends AppError {
    constructor(message: string = "Bad Request") {
        super(message, STATUS_CODES.BAD_REQUEST);
        this.name = "BadRequestError";
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = "Unauthorized") {
        super(message, STATUS_CODES.UNAUTHORIZED);
        this.name = "UnauthorizedError";
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = "Forbidden") {
        super(message, STATUS_CODES.FORBIDDEN);
        this.name = "ForbiddenError";
    }
}

export class NotFoundError extends AppError {
    constructor(message: string = "Resource Not Found") {
        super(message, STATUS_CODES.NOT_FOUND);
        this.name = "NotFoundError";
    }
}

export class ConflictError extends AppError {
    constructor(message: string = "Conflict") {
        super(message, STATUS_CODES.CONFLICT);
        this.name = "ConflictError";
    }
}

export class UnprocessableEntityError extends AppError {
    constructor(message: string = "Unprocessable Entity") {
        super(message, STATUS_CODES.UNPROCESSABLE_ENTITY);
        this.name = "UnprocessableEntityError";
    }
}

export class TooManyRequestsError extends AppError {
    constructor(message: string = "Too Many Requests") {
        super(message, STATUS_CODES.TOO_MANY_REQUESTS);
        this.name = "TooManyRequestsError";
    }
}

export class MethodNotAllowedError extends AppError {
    constructor(message: string = "Method Not Allowed") {
        super(message, STATUS_CODES.METHOD_NOT_ALLOWED);
        this.name = "MethodNotAllowedError";
    }
}

export class InternalServerError extends AppError {
    constructor(message: string = "Internal Server Error") {
        super(message, STATUS_CODES.INTERNAL_SERVER_ERROR);
        this.name = "InternalServerError";
    }
}
