import { StandardizedError, ErrorContext, ErrorMetadata } from './StandardizedError';
import { NOT_FOUND, BAD_REQUEST, CONFLICT } from 'http-status-codes';

export class BusinessError extends StandardizedError {
    constructor(
        message: string,
        code: number = BAD_REQUEST,
        context: ErrorContext = {},
        metadata: Partial<ErrorMetadata> = {}
    ) {
        super(
            message,
            code,
            code,
            context,
            {
                severity: 'medium',
                category: 'business',
                retryable: false,
                alertable: false,
                tags: ['business', 'logic'],
                ...metadata
            }
        );
    }
}

export class NotFoundError extends BusinessError {
    constructor(message: string, context: ErrorContext = {}) {
        super(message, NOT_FOUND, context, {
            severity: 'low',
            tags: ['business', 'not-found']
        });
    }
}

export class ConflictError extends BusinessError {
    constructor(message: string, context: ErrorContext = {}) {
        super(message, CONFLICT, context, {
            severity: 'medium',
            tags: ['business', 'conflict']
        });
    }
}