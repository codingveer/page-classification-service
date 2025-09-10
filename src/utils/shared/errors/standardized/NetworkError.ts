import { StandardizedError, ErrorContext, ErrorMetadata } from './StandardizedError';
import { REQUEST_TIMEOUT, SERVICE_UNAVAILABLE, BAD_GATEWAY } from 'http-status-codes';

interface NetworkErrorType extends Error {
    code?: string;
    response?: {
        status: number;
    };
}

export class NetworkError extends StandardizedError {
    constructor(
        message: string,
        originalError?: NetworkErrorType,
        context: ErrorContext = {},
        metadata: Partial<ErrorMetadata> = {}
    ) {
        const isTimeout = originalError?.code === 'ETIMEDOUT' || 
                         originalError?.code === 'ECONNABORTED' ||
                         originalError?.message?.includes('timeout');

        const isConnectionRefused = originalError?.code === 'ECONNREFUSED' ||
                                   originalError?.message?.includes('ECONNREFUSED');

        let status = BAD_GATEWAY;
        if (isTimeout) status = REQUEST_TIMEOUT;
        if (isConnectionRefused) status = SERVICE_UNAVAILABLE;

        super(
            message,
            status,
            status,
            context,
            {
                severity: isTimeout ? 'medium' : 'high',
                category: 'network',
                retryable: true,
                alertable: isConnectionRefused,
                tags: ['network', 'http', 'external'],
                ...metadata
            },
            originalError
        );
    }
}