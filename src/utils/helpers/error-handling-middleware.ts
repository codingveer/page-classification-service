import { FastifyRequest, FastifyReply } from 'fastify';
import { ErrorHandler } from '../shared/errors/standardized/ErrorHandler';

// Global error handler for unhandled 404 errors
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    if (reason?.response?.status === 404) {
        console.error(`[UNHANDLED 404 ERROR]`, {
            error: reason.message,
            status: reason.response?.status,
            url: reason.config?.url,
            method: reason.config?.method,
            responseData: reason.response?.data,
            timestamp: new Date().toISOString()
        });
    } else if (reason?.message?.includes('404')) {
        console.error(`[UNHANDLED 404 ERROR]`, {
            error: reason.message,
            stack: reason.stack,
            timestamp: new Date().toISOString()
        });
    }
});

process.on('uncaughtException', (error: Error) => {
    if (error.message?.includes('404')) {
        console.error(`[UNCAUGHT 404 ERROR]`, {
            error: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Middleware to handle 404 errors and other HTTP errors gracefully
 */
export async function errorHandlingMiddleware(
    error: any,
    request: FastifyRequest,
    reply: FastifyReply
) {
    const context = ErrorHandler.extractContext(request);

    // Handle specific error types
    if (error.statusCode === 404 || error.status === 404) {
        console.warn(`404 Error: ${error.message}`, {
            url: request.url,
            method: request.method,
            context
        });

        return reply.code(404).send({
            error: 'Not Found',
            message: error.message || 'Resource not found',
            statusCode: 404,
            timestamp: new Date().toISOString()
        });
    }

    if (error.statusCode === 429 || error.status === 429) {
        console.warn(`429 Rate Limited: ${error.message}`, {
            url: request.url,
            method: request.method,
            context
        });

        return reply.code(429).send({
            error: 'Too Many Requests',
            message: 'Rate limit exceeded. Please try again later.',
            statusCode: 429,
            timestamp: new Date().toISOString()
        });
    }

    // Handle network errors
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
        console.error(`Network Error: ${error.message}`, {
            url: request.url,
            method: request.method,
            context
        });

        return reply.code(503).send({
            error: 'Service Unavailable',
            message: 'External service is temporarily unavailable',
            statusCode: 503,
            timestamp: new Date().toISOString()
        });
    }

    // Handle validation errors
    if (error.statusCode === 400 || error.status === 400) {
        console.warn(`400 Bad Request: ${error.message}`, {
            url: request.url,
            method: request.method,
            context
        });

        return reply.code(400).send({
            error: 'Bad Request',
            message: error.message || 'Invalid request parameters',
            statusCode: 400,
            timestamp: new Date().toISOString()
        });
    }

    // Default error handling
    console.error(`Unhandled Error: ${error.message}`, {
        url: request.url,
        method: request.method,
        stack: error.stack,
        context
    });

    return reply.code(500).send({
        error: 'Internal Server Error',
        message: 'An unexpected error occurred',
        statusCode: 500,
        timestamp: new Date().toISOString()
    });
}

/**
 * Middleware to handle 404 errors for unmatched routes
 */
export async function notFoundHandler(
    request: FastifyRequest,
    reply: FastifyReply
) {
    console.warn(`404 Route Not Found: ${request.method} ${request.url}`, {
        url: request.url,
        method: request.method,
        headers: request.headers
    });

    return reply.code(404).send({
        error: 'Not Found',
        message: `Route ${request.method} ${request.url} not found`,
        statusCode: 404,
        timestamp: new Date().toISOString()
    });
}