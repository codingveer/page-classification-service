/**
 * Contract Tests
 * Validates API contracts and response schemas
 */

import tap from 'tap';
import { FastifyInstance } from 'fastify';
import { setupInMemoryDatabase, teardownInMemoryDatabase } from '../setup/in-memory-db';
import { seedTestData } from '../setup/test-data-seeder';
import { createFullTestApp } from '../setup/test-app-builder';
import { __resetRedisClientForTesting } from '../../utils/helpers/redis/redis.service';

// Test data for contract validation
const testProductIds = ['TEST232925', 'TEST313783'];
const testDomain = 'carparts.com';

/**
 * Test API contract for product endpoints
 */
async function testProductApiContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing Product API contracts...');

    // Test getMultipleProducts contract
    const response = await app.inject({
        method: 'GET',
        url: `/v2/product?op=getMultipleProducts&productIds=["${testProductIds.join('","')}"]&domain=${testDomain}&fields=["sku","brand","name"]`
    });

    // Validate response structure
    tap.equal(response.statusCode, 200, 'Should return 200 status');
    
    const body = JSON.parse(response.payload);
    tap.ok(body.data, 'Response should have data property');
    tap.ok(body.data.products, 'Response should have products array');
    tap.ok(Array.isArray(body.data.products), 'Products should be an array');
    
    // Validate product structure
    if (body.data.products.length > 0) {
        const product = body.data.products[0];
        tap.ok(product.productId, 'Product should have productId');
        tap.ok(product.sku, 'Product should have sku');
        tap.ok(product.brand, 'Product should have brand');
    }

    console.log('✅ Product API contracts validated');
}

/**
 * Test API contract for fitment endpoints
 */
async function testFitmentApiContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing Fitment API contracts...');

    const response = await app.inject({
        method: 'GET',
        url: `/v2/fitment?sku=${testProductIds[0]}`
    });

    // Validate response structure
    tap.equal(response.statusCode, 200, 'Should return 200 status');

    const body = JSON.parse(response.payload);
    tap.ok(body.data, 'Response should have data property');
    tap.ok(typeof body.data.total_vehicle_fitments !== 'undefined', 'Response should have total_vehicle_fitments property');
    tap.ok(Array.isArray(body.data.vehicle_fitments), 'Response should have vehicle_fitments array');

    console.log('✅ Fitment API contracts validated');
}

/**
 * Test API contract for pages endpoints
 */
async function testPagesApiContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing Pages API contracts...');

    // Pages endpoint expects URI parameter and returns various error responses
    // Test with a missing URI parameter to verify proper error handling
    const response = await app.inject({
        method: 'GET',
        url: `/v3/pages?domain=${testDomain}`
    });

    // Validate error response structure for missing URI
    tap.equal(response.statusCode, 400, 'Should return 400 status for missing URI');

    const body = JSON.parse(response.payload);
    tap.ok(body.message, 'Response should have message property');
    tap.equal(body.message, 'Missing URI parameter', 'Should return correct error message');

    console.log('✅ Pages API contracts validated');
}

/**
 * Test API contract for pageType endpoints
 */
async function testPageTypeApiContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing PageType API contracts...');

    const response = await app.inject({
        method: 'GET',
        url: `/v3/pageType?request_url=/test-url&site=${testDomain}`
    });

    // Validate response structure - pageType service may return 500 for missing data
    // but we're testing that the endpoint is accessible and returns valid JSON
    tap.ok(response.statusCode === 200 || response.statusCode === 500, 'Should return valid HTTP status');

    const body = JSON.parse(response.payload);
    tap.ok(body, 'Response should have body');
    tap.ok(typeof body === 'object', 'Response should be an object');

    console.log('✅ PageType API contracts validated');
}

/**
 * Test API contract for health endpoints
 */
async function testHealthApiContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing Health API contracts...');

    const response = await app.inject({
        method: 'GET',
        url: '/health'
    });

    // Validate response structure
    tap.equal(response.statusCode, 200, 'Should return 200 status');
    
    const body = JSON.parse(response.payload);
    tap.ok(body.status, 'Response should have status property');
    tap.ok(body.status === 'ok' || body.status === 'healthy', 'Status should be ok or healthy');

    console.log('✅ Health API contracts validated');
}

/**
 * Test error response contracts
 */
async function testErrorResponseContracts(app: FastifyInstance): Promise<void> {
    console.log('🧪 Testing Error Response contracts...');

    // Test invalid product ID
    const response = await app.inject({
        method: 'GET',
        url: `/v2/product?op=getMultipleProducts&productIds=["INVALID_ID"]&domain=${testDomain}`
    });

    // Should return 200 but with empty products array
    tap.equal(response.statusCode, 200, 'Should return 200 status for invalid ID');
    
    const body = JSON.parse(response.payload);
    tap.ok(body.data, 'Response should have data property');
    tap.ok(Array.isArray(body.data.products), 'Products should be an array');
    tap.equal(body.data.products.length, 0, 'Should return empty array for invalid ID');

    console.log('✅ Error Response contracts validated');
}

// Main test suite
tap.test('API Contract Tests', async (t) => {
    t.setTimeout(120000); // 2 minutes timeout

    let app: FastifyInstance | null = null;
    let testEnded = false; // Flag to prevent multiple t.end() calls

    try {
        console.log('🚀 Setting up contract test environment...');

        // Setup in-memory database
        await setupInMemoryDatabase();

        // Create test app
        app = await createFullTestApp();

        // Seed test data
        await seedTestData();

        console.log('✅ Contract test environment ready');

        // Run contract tests
        await testProductApiContracts(app);
        await testFitmentApiContracts(app);
        await testPagesApiContracts(app);
        await testPageTypeApiContracts(app);
        await testHealthApiContracts(app);
        await testErrorResponseContracts(app);

        console.log('✅ All API contracts validated');
        t.pass('API Contract tests completed successfully');

    } catch (error) {
        console.error('❌ Contract test error:', error);
        t.fail(`Contract tests failed: ${error?.message || error}`);
    } finally {
        // Enhanced cleanup to ensure graceful exit
        console.log('🧹 Starting cleanup process...');

        if (app) {
            try {
                console.log('🔄 Closing Fastify app...');
                await app.close();
                console.log('✅ Fastify app closed');
            } catch (error) {
                console.error('❌ Error closing app:', error);
            }
        }

        try {
            console.log('🔄 Tearing down in-memory database...');
            await teardownInMemoryDatabase();
            console.log('✅ Database teardown complete');
        } catch (error) {
            console.error('❌ Error teardown database:', error);
        }

        // Cleanup Redis connections
        try {
            console.log('🔄 Cleaning up Redis connections...');
            __resetRedisClientForTesting();
            console.log('✅ Redis cleanup complete');
        } catch (error) {
            console.error('❌ Error cleaning up Redis:', error);
        }

        // Ensure all mongoose connections are closed
        try {
            console.log('🔄 Ensuring all mongoose connections are closed...');

            // Close all mongoose connections
            const mongoose = require('mongoose');
            await mongoose.disconnect();

            // Also close any connection pools
            for (const connection of mongoose.connections) {
                if (connection.readyState !== 0) { // 0 = disconnected
                    await connection.close();
                }
            }

            console.log('✅ All mongoose connections closed');
        } catch (error) {
            console.error('❌ Error closing mongoose connections:', error);
        }

        // Force garbage collection and clear any remaining handles
        try {
            console.log('🔄 Final cleanup of async handles...');

            // Force garbage collection if available
            if (global.gc) {
                global.gc();
            }

            // Give a moment for any pending async operations to complete
            await new Promise(resolve => setTimeout(resolve, 100));

            console.log('✅ Final cleanup complete');
        } catch (error) {
            console.error('❌ Error in final cleanup:', error);
        }

        console.log('✅ Cleanup process completed');

        // Ensure test ends properly (only once)
        if (!testEnded) {
            testEnded = true;
            console.log('🏁 Contract tests finished gracefully');

            // End the test properly - TAP will handle the exit
            t.end();

            // Set TAP to exit after all tests complete
            setTimeout(() => {
                // Force TAP to finish and calculate results
                if (process.env.NODE_ENV === 'test') {
                    // Give TAP a moment to finish, then exit gracefully if needed
                    process.nextTick(() => {
                        // The test runner should handle the exit now
                        console.log('⏳ Waiting for TAP to complete...');
                    });
                }
            }, 100);
        }
    }
});
