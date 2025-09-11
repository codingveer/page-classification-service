import { StandardizedError, ErrorContext, ErrorMetadata } from './StandardizedError';
import { BAD_REQUEST, UNPROCESSABLE_ENTITY } from 'http-status-codes';

export class ValidationError extends StandardizedError {
    constructor(
        message: string,
        field?: string,
        context: ErrorContext = {},
        metadata: Partial<ErrorMetadata> = {}
    ) {
        super(
            message,
            UNPROCESSABLE_ENTITY,
            UNPROCESSABLE_ENTITY,
            {
                ...context,
                field
            },
            {
                severity: 'low',
                category: 'validation',
                retryable: false,
                alertable: false,
                tags: ['validation', 'input'],
                ...metadata
            }
        );
    }
}