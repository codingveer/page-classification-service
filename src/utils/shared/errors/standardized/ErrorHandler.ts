import { FastifyRequest, FastifyReply } from 'fastify';
import { StandardizedError, ErrorContext } from './StandardizedError';
import { DatabaseError } from './DatabaseError';
import { ValidationError } from './ValidationError';
import { NetworkError } from './NetworkError';
import { BusinessError } from './BusinessError';
import Logger from '../../core/Logger';

export class ErrorHandler {
    /**
     * Extract context from Fastify request
     */
    static extractContext(request: FastifyRequest): ErrorContext {
        return {
            requestId: request.id,
            userAgent: request.headers['user-agent'],
            ip: request.ip,
            url: request.url,
            method: request.method,
            service: 'pdp-aggregator-service'
        };
    }

    /**
     * Create standardized error from various error types
     */
    static createStandardizedError(
        error: any,
        context: ErrorContext = {},
        operation?: string
    ): StandardizedError {
        // If it's already a StandardizedError, return as is
        if (error instanceof StandardizedError) {
            return error;
        }

        // Add operation to context
        if (operation) {
            context.operation = operation;
        }

        // Handle specific error types
        if (error.name === 'MongoNetworkError' || 
            error.message?.includes('ECONNREFUSED') ||
            error.message?.includes('connection')) {
            return new DatabaseError(
                'Database connection failed',
                error,
                context
            );
        }

        if (error.name === 'ValidationError' || 
            error.name === 'CastError' ||
            error.message?.includes('validation')) {
            return new ValidationError(
                error.message || 'Validation failed',
                error.path || error.field,
                context
            );
        }

        if (error.code === 'ETIMEDOUT' || 
            error.code === 'ECONNABORTED' ||
            error.message?.includes('timeout')) {
            return new NetworkError(
                'Request timeout',
                error,
                context
            );
        }

        if (error.code === 'ECONNREFUSED' ||
            error.message?.includes('ECONNREFUSED')) {
            return new NetworkError(
                'Service unavailable',
                error,
                context
            );
        }

        if (error.status === 404 || error.message?.includes('not found')) {
            return new BusinessError(
                error.message || 'Resource not found',
                404,
                context
            );
        }

        // Default to generic StandardizedError
        return new StandardizedError(
            error.message || 'Internal server error',
            error.code || 500,
            error.status || 500,
            context,
            {
                severity: 'high',
                category: 'system',
                retryable: false,
                alertable: true
            },
            error
        );
    }

    /**
     * Handle and log error
     */
    static handleError(
        error: any,
        request: FastifyRequest,
        reply: FastifyReply,
        operation?: string
    ): void {
        const context = this.extractContext(request);
        const standardizedError = this.createStandardizedError(error, context, operation);

        // Log error with structured format
        this.logError(standardizedError, request);

        // Send appropriate response
        this.sendErrorResponse(standardizedError, reply);
    }

    /**
     * Log error in structured format for Kibana
     */
    static logError(error: StandardizedError, request: FastifyRequest): void {
        const logData = {
            ...error.toLogFormat(),
            request: {
                id: request.id,
                method: request.method,
                url: request.url,
                headers: {
                    'user-agent': request.headers['user-agent'],
                    'x-forwarded-for': request.headers['x-forwarded-for'],
                    'x-real-ip': request.headers['x-real-ip']
                },
                query: request.query,
                params: request.params
            },
            environment: {
                nodeEnv: process.env.NODE_ENV,
                service: 'pdp-aggregator-service',
                version: process.env.npm_package_version || 'unknown'
            }
        };

        // Use appropriate log level based on severity
        switch (error.getSeverity()) {
            case 'critical':
                Logger.error('Critical error occurred', logData);
                break;
            case 'high':
                Logger.error('High severity error occurred', logData);
                break;
            case 'medium':
                Logger.warn('Medium severity error occurred', logData);
                break;
            case 'low':
                Logger.info('Low severity error occurred', logData);
                break;
            default:
                Logger.error('Error occurred', logData);
        }

        // Send alert for critical errors
        if (error.shouldAlert()) {
            this.sendAlert(error, request);
        }
    }

    /**
     * Send error response to client
     */
    static sendErrorResponse(error: StandardizedError, reply: FastifyReply): void {
        const response = error.toApiFormat();
        reply.status(error.status).send(response);
    }

    /**
     * Send alert for critical errors (implement based on your alerting system)
     */
    static sendAlert(error: StandardizedError, request: FastifyRequest): void {
        // TODO: Implement alerting system (e.g., Slack, PagerDuty, etc.)
        Logger.error('ALERT: Critical error requires immediate attention', {
            error: error.toLogFormat(),
            request: {
                id: request.id,
                url: request.url,
                method: request.method
            }
        });
    }

    /**
     * Global error handler for Fastify
     */
    static globalErrorHandler(
        error: any,
        request: FastifyRequest,
        reply: FastifyReply
    ): void {
        this.handleError(error, request, reply, 'global-handler');
    }
}