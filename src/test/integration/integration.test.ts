/**
 * Refactored Integration Tests with In-Memory Database
 * Fast, reliable integration tests without external database dependency
 */

import { configDotenv } from 'dotenv';
const envFile = `.env.${process.env.NODE_ENV ?? 'test'}`;
configDotenv({ path: envFile });

import tap from 'tap';
import { 
    setupIntegrationTest, 
    teardownIntegrationTest, 
    runIntegrationTests,
    IntegrationTestContext 
} from '../setup/integration-test-helper';

// Import test modules
import {
    pdpTests,
    testFields,
    testSetKit,
    testForWOS,
    testForDuplicateKitSku,
    testForHasFitNoteAndSeRequiredNodes,
    testForFilterByVehicle,
    testForUpsellProductId,
    testSkusQPSupport,
    testMultiPartName,
    testCrosssellSkus,
    testLifetimeWarranty
} from '../../modules/products/__tests__/products.test';

import {
    fitmentTestFields,
    testSize,
    testOffset
} from '../../modules/fitment/__tests__/fitment.test';

import pageTypeTests from '../../modules/pageType/__tests__/index.test';

import { 
    basicPagesCallValidation, 
    pagesCallWithVehicleFitmentsValidation, 
    pagesMissingDomainValidation 
} from '../../modules/pages/__tests__/pages.test';

/**
 * Integration Tests with In-Memory Database
 * 
 * Benefits:
 * - ⚡ Fast execution (no network calls)
 * - 🔒 Isolated tests (fresh database per test)
 * - 🚀 Parallel execution possible
 * - 🛠️ No external dependencies
 * - 💰 No database hosting costs
 */
tap.test('Integration Tests with In-Memory Database', async (t) => {
    t.setTimeout(180000); // 3 minutes timeout (increased for setup/teardown)

    let testContext: IntegrationTestContext | null = null;

    try {
        // Setup integration test environment
        console.log('🚀 Setting up integration test environment...');
        testContext = await setupIntegrationTest();
        
        console.log('✅ Integration test environment ready');
        console.log(`📡 Database URI: ${testContext.mongoUri}`);

        // Run all integration tests with shared context
        console.log('🧪 Running integration tests...');
        
        // Run tests directly without the helper that closes the app
        console.log('📦 Running product tests...');
        await Promise.all([
            testFields(testContext.app),
            testSetKit(testContext.app),
            testForWOS(testContext.app),
            testForDuplicateKitSku(testContext.app),
            testForHasFitNoteAndSeRequiredNodes(testContext.app),
            testForFilterByVehicle(testContext.app),
            testForUpsellProductId(testContext.app),
            testSkusQPSupport(testContext.app),
            testMultiPartName(testContext.app),
            testCrosssellSkus(testContext.app),
            testLifetimeWarranty(testContext.app),
        ]);
        console.log('✅ Product tests completed');

        // Fitment tests
        console.log('🚗 Running fitment tests...');
        await Promise.all([
            fitmentTestFields(testContext.app),
            testSize(testContext.app),
            testOffset(testContext.app),
        ]);
        console.log('✅ Fitment tests completed');

        // Pages tests
        console.log('📄 Running pages tests...');
        await Promise.all([
            basicPagesCallValidation(testContext.app),
            pagesCallWithVehicleFitmentsValidation(testContext.app),
            pagesMissingDomainValidation(testContext.app),
        ]);
        console.log('✅ Pages tests completed');

        // PageType tests
        console.log('🏷️ Running pageType tests...');
        await pageTypeTests(testContext.app);
        console.log('✅ PageType tests completed');

        // PDP tests
        console.log('🛍️ Running PDP tests...');
        await pdpTests(testContext.app);
        console.log('✅ PDP tests completed');

        console.log('🎉 All integration tests completed successfully');
        t.pass('All integration tests completed');

    } catch (error) {
        console.error('❌ Integration test error:', error);
        t.fail(`Integration tests failed: ${error?.message || error}`);
    } finally {
        // Cleanup test environment
        if (testContext) {
            try {
                console.log('🧹 Cleaning up test environment...');
                await teardownIntegrationTest();
                console.log('✅ Test environment cleanup complete');
            } catch (cleanupError) {
                console.error('❌ Test environment cleanup error:', cleanupError);
            }
        }
        
        t.end();
    }
});

/**
 * Performance-focused integration tests
 * Run critical path tests with minimal setup
 */
tap.test('Fast Integration Tests', async (t) => {
    t.setTimeout(120000); // 2 minutes timeout (increased for setup)

    let testContext: IntegrationTestContext | null = null;

    try {
        console.log('🚀 Setting up fast integration test...');
        testContext = await setupIntegrationTest();
        
        console.log('🧪 Running critical path tests...');
        // Run only the most critical tests
        await Promise.all([
            testFields(testContext.app),
            testSetKit(testContext.app),
            fitmentTestFields(testContext.app),
            basicPagesCallValidation(testContext.app)
        ]);
        
        console.log('✅ Fast integration tests completed');
        t.pass('Fast integration tests completed');
    } catch (error) {
        console.error('❌ Fast integration test error:', error);
        t.fail(`Fast integration tests failed: ${error?.message || error}`);
    } finally {
        // Don't teardown here - let the main test handle cleanup
        t.end();
    }
});

/**
 * Database connectivity tests
 * Verify in-memory database is working correctly
 */
tap.test('Database Connectivity Tests', async (t) => {
    t.setTimeout(60000); // 1 minute timeout

    let testContext: IntegrationTestContext | null = null;

    try {
        console.log('🚀 Setting up database connectivity test...');
        testContext = await setupIntegrationTest();
        
        // Test basic database operations
        t.test('Database connection', async (st) => {
            st.ok(testContext!.mongoUri, 'Should have MongoDB URI');
            st.ok(testContext!.mongoUri.includes('127.0.0.1'), 'Should be local connection');
            st.end();
        });
        
        t.test('Database operations', async (st) => {
            // Test that we can query the database
            const response = await testContext!.app.inject({
                method: 'GET',
                url: '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","brand"]'
            });
            
            st.equal(response.statusCode, 200, 'Should return 200 status');
            const body = JSON.parse(response.payload);
            st.ok(body.data.products, 'Should have products data');
            st.equal(body.data.products.length, 2, 'Should return 2 products');
            st.end();
        });
        
        console.log('✅ Database connectivity tests completed');
        t.pass('Database connectivity tests completed');
    } catch (error) {
        console.error('❌ Database connectivity test error:', error);
        t.fail(`Database connectivity tests failed: ${error?.message || error}`);
    } finally {
        // Don't teardown here - let the main test handle cleanup
        t.end();
    }
});
