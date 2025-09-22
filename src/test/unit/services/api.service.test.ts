/**
 * Unit Tests for ApiService
 * Tests the core API service functionality to improve function coverage
 */

import tap from 'tap';
import { Test } from 'tap';
import ApiService from '../../../utils/shared/ApiService';

tap.test('ApiService Unit Tests', async (t: Test) => {
    // Mock console methods to suppress expected error output during tests
    const originalConsoleWarn = console.warn;
    const originalConsoleError = console.error;

    t.beforeEach(() => {
        console.warn = () => {}; // Silent mock
        console.error = () => {}; // Silent mock
    });

    t.afterEach(() => {
        console.warn = originalConsoleWarn;
        console.error = originalConsoleError;
    });

    t.test('should create ApiService instance', async (t: Test) => {
        const apiService = new ApiService();
        
        t.ok(apiService, 'Should create ApiService instance');
        t.equal(apiService.domain, null, 'Should initialize domain as null');
        t.ok(apiService.http, 'Should have http instance');
        t.equal(typeof apiService.isBot, 'boolean', 'Should have isBot property');
    });

    t.test('should handle _logApiError method', async (t: Test) => {
        const apiService = new ApiService();
        
        // Test 404 error logging
        const error404 = {
            response: {
                status: 404,
                data: { message: 'Not found' }
            },
            config: {
                baseURL: 'https://api.example.com',
                url: '/test'
            }
        };

        // Test that the method doesn't throw
        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', error404, { testContext: 'test' });
        }, 'Should not throw when logging 404 error');
    });

    t.test('should handle _logApiError for 429 error', async (t: Test) => {
        const apiService = new ApiService();
        
        const error429 = {
            response: {
                status: 429,
                data: { message: 'Rate limited' }
            },
            config: {
                baseURL: 'https://api.example.com',
                url: '/test'
            }
        };

        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', error429);
        }, 'Should not throw when logging 429 error');
    });

    t.test('should handle _logApiError for network error', async (t: Test) => {
        const apiService = new ApiService();
        
        const networkError = {
            code: 'ECONNREFUSED',
            message: 'Connection refused',
            config: {
                url: '/test'
            }
        };

        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', networkError);
        }, 'Should not throw when logging network error');
    });

    t.test('should handle _logApiError for generic error', async (t: Test) => {
        const apiService = new ApiService();
        
        const genericError = {
            message: 'Generic error',
            config: {
                baseURL: 'https://api.example.com',
                url: '/test'
            }
        };

        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', genericError);
        }, 'Should not throw when logging generic error');
    });

    t.test('should handle _logApiError without config', async (t: Test) => {
        const apiService = new ApiService();
        
        const errorWithoutConfig = {
            message: 'Error without config'
        };

        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', errorWithoutConfig);
        }, 'Should not throw when logging error without config');
    });

    t.test('should handle _logApiError with context', async (t: Test) => {
        const apiService = new ApiService();
        
        const error = {
            message: 'Test error',
            config: {
                url: '/test'
            }
        };

        const context = {
            customField: 'customValue',
            requestId: '12345'
        };

        t.doesNotThrow(() => {
            apiService._logApiError('testMethod', error, context);
        }, 'Should not throw when logging error with context');
    });

    t.end();
});