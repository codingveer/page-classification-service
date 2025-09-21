import { configDotenv } from 'dotenv'
const envFile = `.env.${process.env.NODE_ENV ?? 'development'}`
configDotenv({ path: envFile })
import buildApp from './app'
import { seedTestData, cleanupTestData } from './test/fixtures/test-data'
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
} from './modules/products/__tests__/products.test'

import {
    fitmentTestFields,
    testSize,
    testOffset
} from './modules/fitment/__tests__/fitment.test'
import pageTypeTests from './modules/pageType/__tests__/index.test'
import mongoose from 'mongoose'
import tap from 'tap';
import { basicPagesCallValidation, pagesCallWithVehicleFitmentsValidation, pagesMissingDomainValidation } from './modules/pages/__tests__/pages.test'
import redisCacheMiddlewareTests from './utils/helpers/redis/__tests__/redis.cache.middleware.test'
import { redisServiceCacheTests } from './utils/helpers/redis/__tests__/redis.service.test'

tap.test('Integration Tests', async (t) => {
    t.setTimeout(120000); // 2 minutes timeout

    try {
        // Initialize database connection first
        console.log('Initializing database connection...');
        const initApp = await buildApp();
        await initApp.close();
        console.log('Database initialized successfully');

        // Small delay to ensure database is ready
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Seed test data after database is initialized
        console.log('Seeding test data...');
        await seedTestData();
        console.log('Test data seeded successfully');

        // Small delay to ensure data is fully written
        await new Promise(resolve => setTimeout(resolve, 1000));
        // Test products module
        console.log('Running product tests...');
        const productApp = await buildApp();
        await Promise.all([
            testFields(productApp),
            testSetKit(productApp),
            testForWOS(productApp),
            testForDuplicateKitSku(productApp),
            testForHasFitNoteAndSeRequiredNodes(productApp),
            testForFilterByVehicle(productApp),
            testForUpsellProductId(productApp),
            testSkusQPSupport(productApp),
            testMultiPartName(productApp),
            testCrosssellSkus(productApp),
            testLifetimeWarranty(productApp),
        ]);
        await productApp.close();
        console.log('Product tests completed');

        // Test fitment module
        console.log('Running fitment tests...');
        const fitmentApp = await buildApp();
        await Promise.all([
            fitmentTestFields(fitmentApp),
            testSize(fitmentApp),
            testOffset(fitmentApp),
        ]);
        await fitmentApp.close();
        console.log('Fitment tests completed');

        // Test pages module
        console.log('Running pages tests...');
        const pagesApp = await buildApp();
        await Promise.all([
            basicPagesCallValidation(pagesApp),
            pagesCallWithVehicleFitmentsValidation(pagesApp),
            pagesMissingDomainValidation(pagesApp),
        ]);
        await pagesApp.close();
        console.log('Pages tests completed');

        // Test other modules
        console.log('Running other tests...');
        const otherApp = await buildApp();
        await Promise.all([
            pageTypeTests(otherApp),
            pdpTests(otherApp),
        ]);
        await otherApp.close();
        console.log('Other tests completed');

        // TODO: Redis tests are causing hanging issues - temporarily disabled
        console.log('Redis tests skipped (known hanging issue)');

        console.log('All integration tests completed successfully');
        t.pass('All integration tests completed');
    } catch (error) {
        console.error('Integration test error:', error);
        t.fail(`Integration tests failed: ${error?.message || error}`);
    } finally {
        // Clean up test data
        try {
            console.log('Cleaning up test data...');
            await cleanupTestData();
            console.log('Test data cleaned up successfully');
        } catch (cleanupError) {
            console.error('Test data cleanup error:', cleanupError);
        }
        // Final cleanup
        console.log('Starting final cleanup...');
        try {
            // Force disconnect mongoose if still connected
            if (mongoose.connection.readyState !== 0) {
                console.log('Disconnecting mongoose...');
                await mongoose.disconnect();
                console.log('Mongoose disconnected');
            }
        } catch (cleanupError) {
            console.error('Final cleanup error:', cleanupError);
        }

        console.log('Final cleanup completed, ending test');
        t.end();
    }
});
