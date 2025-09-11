/**
 * Enhanced Logging Configuration
 * This provides detailed logging for HTTP requests and responses to help identify 404 error sources
 */

interface LogContext {
    service?: string;
    method?: string;
    url?: string;
    status?: number;
    duration?: number;
    error?: string;
    requestId?: string;
    timestamp?: string;
    [key: string]: any;
}

class EnhancedLogger {
    private static instance: EnhancedLogger;
    private requestCounter = 0;

    static getInstance(): EnhancedLogger {
        if (!EnhancedLogger.instance) {
            EnhancedLogger.instance = new EnhancedLogger();
        }
        return EnhancedLogger.instance;
    }

    private generateRequestId(): string {
        return `req-${++this.requestCounter}-${Date.now()}`;
    }

    logHttpRequest(method: string, url: string, context: LogContext = {}): string {
        const requestId = this.generateRequestId();
        const logData = {
            requestId,
            type: 'HTTP_REQUEST',
            method: method.toUpperCase(),
            url,
            timestamp: new Date().toISOString(),
            ...context
        };

        console.log(`[HTTP REQUEST] ${method.toUpperCase()} ${url} ${JSON.stringify(logData)}`);
        return requestId;
    }

    logHttpResponse(requestId: string, method: string, url: string, status: number, duration: number, context: LogContext = {}): void {
        const logData = {
            requestId,
            type: 'HTTP_RESPONSE',
            method: method.toUpperCase(),
            url,
            status,
            duration: `${duration}ms`,
            timestamp: new Date().toISOString(),
            ...context
        };

        if (status >= 400) {
            console.error(`[HTTP ERROR] ${method.toUpperCase()} ${url} - ${status} ${JSON.stringify(logData)}`);
        } else {
            console.log(`[HTTP SUCCESS] ${method.toUpperCase()} ${url} - ${status} ${JSON.stringify(logData)}`);
        }
    }

    log404Error(service: string, method: string, url: string, context: LogContext = {}): void {
        const logData = {
            type: '404_ERROR',
            service,
            method: method.toUpperCase(),
            url,
            status: 404,
            timestamp: new Date().toISOString(),
            ...context
        };

        console.warn(`[404 ERROR] ${service}:${method.toUpperCase()} ${url} ${JSON.stringify(logData)}`);
    }

    log429Error(service: string, method: string, url: string, context: LogContext = {}): void {
        const logData = {
            type: '429_ERROR',
            service,
            method: method.toUpperCase(),
            url,
            status: 429,
            timestamp: new Date().toISOString(),
            ...context
        };

        console.warn(`[429 ERROR] ${service}:${method.toUpperCase()} ${url} ${JSON.stringify(logData)}`);
    }

    /**
     * Generic error logging method that can be used by any service
     * @param service - The service name (e.g., 'StructuredData', 'ApiService')
     * @param method - The method name where the error occurred
     * @param error - The error object
     * @param context - Additional context data
     */
    logServiceError(service: string, method: string, error: any, context: LogContext = {}): void {
        const baseContext = {
            type: 'SERVICE_ERROR',
            service,
            method: method.toUpperCase(),
            timestamp: new Date().toISOString(),
            ...context
        };

        const fullUrl = error.config?.baseURL ? `${error.config.baseURL}${error.config.url}` : error.config?.url || 'unknown';

        if (error.response?.status === 404) {
            this.log404Error(service, method, fullUrl, {
                ...baseContext,
                responseData: error.response?.data
            });
        } else if (error.response?.status === 429) {
            this.log429Error(service, method, fullUrl, {
                ...baseContext,
                responseData: error.response?.data
            });
        } else {
            const logData = {
                ...baseContext,
                error: error.message,
                statusCode: error.response?.status,
                url: fullUrl,
                responseData: error.response?.data
            };

            console.error(`[ERROR] ${service}:${method.toUpperCase()} - ${error.message} ${JSON.stringify(logData)}`);
        }
    }

    logTimeoutError(service: string, method: string, url: string, timeout: number, context: LogContext = {}): void {
        const logData = {
            type: 'TIMEOUT_ERROR',
            service,
            method: method.toUpperCase(),
            url,
            timeout: `${timeout}ms`,
            timestamp: new Date().toISOString(),
            ...context
        };

        console.error(`[TIMEOUT ERROR] ${service}:${method.toUpperCase()} ${url} ${JSON.stringify(logData)}`);
    }

    logGenericError(message: string, context: LogContext = {}): void {
        const logData = {
            type: 'GENERIC_ERROR',
            message,
            timestamp: new Date().toISOString(),
            ...context
        };

        console.error(`[GENERIC ERROR] ${message} ${JSON.stringify(logData)}`);
    }
}

export const enhancedLogger = EnhancedLogger.getInstance();

// Helper function to wrap HTTP requests with enhanced logging
export function withEnhancedLogging<T>(
    service: string,
    method: string,
    url: string,
    requestFn: () => Promise<T>,
    context: LogContext = {}
): Promise<T> {
    const requestId = enhancedLogger.logHttpRequest(method, url, { service, ...context });
    const startTime = Date.now();

    return requestFn()
        .then(result => {
            const duration = Date.now() - startTime;
            enhancedLogger.logHttpResponse(requestId, method, url, 200, duration, { service, ...context });
            return result;
        })
        .catch(error => {
            const duration = Date.now() - startTime;
            
            if (error.response?.status === 404) {
                enhancedLogger.log404Error(service, method, url, { requestId, duration, ...context });
            } else if (error.response?.status === 429) {
                enhancedLogger.log429Error(service, method, url, { requestId, duration, ...context });
            } else if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
                enhancedLogger.logTimeoutError(service, method, url, duration, { requestId, ...context });
            } else {
                enhancedLogger.logHttpResponse(requestId, method, url, error.response?.status || 500, duration, { 
                    service, 
                    error: error.message, 
                    ...context 
                });
            }
            
            throw error;
        });
}