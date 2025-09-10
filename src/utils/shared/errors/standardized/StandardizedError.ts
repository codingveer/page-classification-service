import { INTERNAL_SERVER_ERROR } from 'http-status-codes';

export interface ErrorContext {
    requestId?: string;
    userId?: string;
    sessionId?: string;
    service?: string;
    operation?: string;
    timestamp?: string;
    userAgent?: string;
    ip?: string;
    url?: string;
    method?: string;
    [key: string]: any;
}

export interface ErrorMetadata {
    severity: 'low' | 'medium' | 'high' | 'critical';
    category: 'validation' | 'database' | 'network' | 'business' | 'system' | 'external';
    retryable: boolean;
    alertable: boolean;
    tags?: string[];
}

export class StandardizedError extends Error {
    public readonly code: number;
    public readonly status: number;
    public readonly context: ErrorContext;
    public readonly metadata: ErrorMetadata;
    public readonly originalError?: Error;
    public readonly timestamp: string;
    public readonly correlationId: string;

    constructor(
        message: string,
        code: number = INTERNAL_SERVER_ERROR,
        status: number = INTERNAL_SERVER_ERROR,
        context: ErrorContext = {},
        metadata: Partial<ErrorMetadata> = {},
        originalError?: Error
    ) {
        super(message);
        
        this.name = this.constructor.name;
        this.code = code;
        this.status = status;
        this.timestamp = new Date().toISOString();
        this.correlationId = context.requestId || this.generateCorrelationId();
        this.originalError = originalError;
        
        this.context = {
            timestamp: this.timestamp,
            correlationId: this.correlationId,
            ...context
        };
        
        this.metadata = {
            severity: 'medium',
            category: 'system',
            retryable: false,
            alertable: false,
            ...metadata
        };

        // Ensure proper prototype chain
        Object.setPrototypeOf(this, StandardizedError.prototype);
        
        // Capture stack trace
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, StandardizedError);
        }
    }

    private generateCorrelationId(): string {
        return `err_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Convert error to structured log format for Kibana
     */
    toLogFormat(): object {
        return {
            error: {
                name: this.name,
                message: this.message,
                code: this.code,
                status: this.status,
                correlationId: this.correlationId,
                timestamp: this.timestamp,
                context: this.context,
                metadata: this.metadata,
                stack: this.stack,
                originalError: this.originalError ? {
                    name: this.originalError.name,
                    message: this.originalError.message,
                    stack: this.originalError.stack
                } : undefined
            }
        };
    }

    /**
     * Convert error to API response format
     */
    toApiFormat(): object {
        return {
            error: {
                message: this.message,
                code: this.code,
                status: this.status,
                correlationId: this.correlationId,
                timestamp: this.timestamp,
                ...(process.env.NODE_ENV === 'development' && {
                    stack: this.stack,
                    context: this.context
                })
            }
        };
    }

    /**
     * Check if error should trigger alerts
     */
    shouldAlert(): boolean {
        return this.metadata.alertable || this.metadata.severity === 'critical';
    }

    /**
     * Check if error is retryable
     */
    isRetryable(): boolean {
        return this.metadata.retryable;
    }

    /**
     * Get error severity level
     */
    getSeverity(): string {
        return this.metadata.severity;
    }

    /**
     * Get error category
     */
    getCategory(): string {
        return this.metadata.category;
    }

    toString(): string {
        return `${this.name}: ${this.message} (Code: ${this.code}, Status: ${this.status}, ID: ${this.correlationId})`;
    }
}