import { FastifyRequest } from 'fastify';
import { StandardizedError, ErrorContext } from './StandardizedError';
import { ErrorHandler } from './ErrorHandler';
import Logger from '../../core/Logger';

export class ErrorWrapper {
    /**
     * Wrap async service method with standardized error handling
     */
    static async wrapService<T>(
        serviceMethod: () => Promise<T>,
        operation: string,
        context: ErrorContext = {}
    ): Promise<T> {
        try {
            return await serviceMethod();
        } catch (error) {
            const standardizedError = ErrorHandler.createStandardizedError(
                error,
                context,
                operation
            );

            // Log the error
            Logger.error(`Service error in ${operation}`, standardizedError.toLogFormat());

            throw standardizedError;
        }
    }

    /**
     * Wrap service method with performance tracking and error handling
     */
    static async wrapServiceWithMetrics<T>(
        serviceMethod: () => Promise<T>,
        operation: string,
        context: ErrorContext = {}
    ): Promise<T> {
        const startTime = performance.now();
        
        try {
            const result = await serviceMethod();
            const duration = performance.now() - startTime;
            
            // Log successful operation
            Logger.info(`Service operation completed`, {
                operation,
                duration: `${duration.toFixed(2)}ms`,
                context
            });
            
            return result;
        } catch (error) {
            const duration = performance.now() - startTime;
            const standardizedError = ErrorHandler.createStandardizedError(
                error,
                {
                    ...context,
                    duration: `${duration.toFixed(2)}ms`
                },
                operation
            );

            // Log the error with performance metrics
            Logger.error(`Service error in ${operation}`, {
                ...standardizedError.toLogFormat(),
                performance: {
                    duration: `${duration.toFixed(2)}ms`,
                    startTime,
                    endTime: performance.now()
                }
            });

            throw standardizedError;
        }
    }

    /**
     * Wrap database operations with specific error handling
     */
    static async wrapDatabase<T>(
        dbOperation: () => Promise<T>,
        operation: string,
        context: ErrorContext = {}
    ): Promise<T> {
        return this.wrapService(dbOperation, `db.${operation}`, {
            ...context,
            service: 'database'
        });
    }

    /**
     * Wrap HTTP client operations with specific error handling
     */
    static async wrapHttpClient<T>(
        httpOperation: () => Promise<T>,
        operation: string,
        context: ErrorContext = {}
    ): Promise<T> {
        return this.wrapService(httpOperation, `http.${operation}`, {
            ...context,
            service: 'http-client'
        });
    }

    /**
     * Wrap business logic operations with specific error handling
     */
    static async wrapBusiness<T>(
        businessOperation: () => Promise<T>,
        operation: string,
        context: ErrorContext = {}
    ): Promise<T> {
        return this.wrapService(businessOperation, `business.${operation}`, {
            ...context,
            service: 'business-logic'
        });
    }
}