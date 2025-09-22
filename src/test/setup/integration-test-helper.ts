/**
 * Integration Test Helper
 * Provides utilities for setting up and managing integration tests with in-memory database
 */

import { FastifyInstance } from 'fastify';
import { setupInMemoryDatabase, teardownInMemoryDatabase, isDatabaseConnected } from './in-memory-db';
import { seedTestData, cleanupTestData } from './test-data-seeder';
import { createFullTestApp } from './test-app-builder';

export interface IntegrationTestContext {
    app: FastifyInstance;
    mongoUri: string;
    isSetup: boolean;
}

let testContext: IntegrationTestContext | null = null;

/**
 * Setup integration test environment
 */
export async function setupIntegrationTest(): Promise<IntegrationTestContext> {
    try {
        console.log('🚀 Setting up integration test environment...');
        
        // Setup in-memory database
        const mongoUri = await setupInMemoryDatabase();
        
        // Wait for database to be ready
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Build test-specific Fastify app
        console.log('🏗️ Building test-specific Fastify application...');
        const app = await createFullTestApp();
        
        // Seed test data
        console.log('🌱 Seeding test data...');
        await seedTestData();
        
        testContext = {
            app,
            mongoUri,
            isSetup: true
        };
        
        console.log('✅ Integration test environment ready');
        return testContext;
    } catch (error) {
        console.error('❌ Failed to setup integration test environment:', error);
        throw error;
    }
}

/**
 * Teardown integration test environment
 */
export async function teardownIntegrationTest(): Promise<void> {
    try {
        if (!testContext) {
            console.log('⚠️ No test context to teardown');
            return;
        }
        
        console.log('🔄 Tearing down integration test environment...');
        
        // Cleanup test data
        await cleanupTestData();
        
        // Close Fastify app
        if (testContext.app) {
            await testContext.app.close();
        }
        
        // Teardown in-memory database
        await teardownInMemoryDatabase();
        
        testContext = null;
        console.log('✅ Integration test environment teardown complete');
    } catch (error) {
        console.error('❌ Failed to teardown integration test environment:', error);
        throw error;
    }
}

/**
 * Get current test context
 */
export function getTestContext(): IntegrationTestContext | null {
    return testContext;
}

/**
 * Check if test environment is ready
 */
export function isTestEnvironmentReady(): boolean {
    return testContext?.isSetup === true && isDatabaseConnected();
}

/**
 * Reset test data (useful for tests that need clean state)
 */
export async function resetTestData(): Promise<void> {
    if (!isTestEnvironmentReady()) {
        throw new Error('Test environment not ready');
    }
    
    await cleanupTestData();
    await seedTestData();
}

/**
 * Run integration test with automatic setup/teardown
 */
export async function runIntegrationTest<T>(
    testFn: (context: IntegrationTestContext) => Promise<T>
): Promise<T> {
    const context = await setupIntegrationTest();
    
    try {
        return await testFn(context);
    } finally {
        await teardownIntegrationTest();
    }
}

/**
 * Run multiple integration tests with shared setup
 */
export async function runIntegrationTests<T>(
    tests: Array<(context: IntegrationTestContext) => Promise<T>>
): Promise<T[]> {
    const context = await setupIntegrationTest();
    const results: T[] = [];
    
    try {
        for (const testFn of tests) {
            const result = await testFn(context);
            results.push(result);
        }
        return results;
    } finally {
        await teardownIntegrationTest();
    }
}

/**
 * Create a test app instance (for individual test setup)
 */
export async function createTestApp(): Promise<FastifyInstance> {
    if (!isTestEnvironmentReady()) {
        throw new Error('Test environment not ready. Call setupIntegrationTest() first.');
    }
    
    return testContext!.app;
}

/**
 * Wait for database operations to complete
 */
export async function waitForDatabaseOperations(timeoutMs: number = 5000): Promise<void> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < timeoutMs) {
        if (isDatabaseConnected()) {
            // Small delay to ensure operations are complete
            await new Promise(resolve => setTimeout(resolve, 100));
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    throw new Error(`Database operations not ready after ${timeoutMs}ms`);
}

/**
 * Get database connection info for debugging
 */
export function getDatabaseInfo(): {
    isConnected: boolean;
    mongoUri?: string;
    readyState?: number;
} {
    return {
        isConnected: isDatabaseConnected(),
        mongoUri: testContext?.mongoUri,
        readyState: testContext?.app ? 1 : 0
    };
}
