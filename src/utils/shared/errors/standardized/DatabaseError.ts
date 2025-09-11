import { StandardizedError, ErrorContext, ErrorMetadata } from './StandardizedError';
import { INTERNAL_SERVER_ERROR, SERVICE_UNAVAILABLE } from 'http-status-codes';

export class DatabaseError extends StandardizedError {
    constructor(
        message: string,
        originalError?: Error,
        context: ErrorContext = {},
        metadata: Partial<ErrorMetadata> = {}
    ) {
        const isConnectionError = originalError?.name === 'MongoNetworkError' || 
                                 originalError?.message?.includes('ECONNREFUSED') ||
                                 originalError?.message?.includes('connection');

        super(
            message,
            isConnectionError ? SERVICE_UNAVAILABLE : INTERNAL_SERVER_ERROR,
            isConnectionError ? SERVICE_UNAVAILABLE : INTERNAL_SERVER_ERROR,
            context,
            {
                severity: isConnectionError ? 'critical' : 'high',
                category: 'database',
                retryable: isConnectionError,
                alertable: isConnectionError,
                tags: ['database', 'mongodb'],
                ...metadata
            },
            originalError
        );
    }
}