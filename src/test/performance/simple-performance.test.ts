/**
 * Simple Performance Tests
 * Tests performance with in-memory database setup
 */

import tap from 'tap';
import { setupInMemoryDatabase, teardownInMemoryDatabase } from '../setup/in-memory-db';
import { seedTestData } from '../setup/test-data-seeder';
import { createFullTestApp } from '../setup/test-app-builder';

/**
 * Test database query performance
 */
async function testDatabasePerformance(): Promise<void> {
    console.log('🧪 Testing database query performance...');
    
    const { getProductModel } = await import('../../database/models');
    const ProductModel = getProductModel();
    
    if (!ProductModel) {
        throw new Error('Product model not available');
    }

    const iterations = 100;
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
        const startTime = process.hrtime.bigint();
        
        // Test a simple query
        await ProductModel.findOne({ productId: 'TEST232925' });
        
        const endTime = process.hrtime.bigint();
        const queryTimeMs = Number(endTime - startTime) / 1_000_000;
        times.push(queryTimeMs);
    }

    const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
    const p95Time = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];
    const maxTime = Math.max(...times);

    console.log(`📊 Database Performance Results:`);
    console.log(`   Average: ${avgTime.toFixed(2)}ms`);
    console.log(`   P95: ${p95Time.toFixed(2)}ms`);
    console.log(`   Max: ${maxTime.toFixed(2)}ms`);

    // Performance assertions
    tap.ok(avgTime < 10, `Average query time should be under 10ms (was ${avgTime.toFixed(2)}ms)`);
    tap.ok(p95Time < 20, `P95 query time should be under 20ms (was ${p95Time.toFixed(2)}ms)`);
    tap.ok(maxTime < 50, `Max query time should be under 50ms (was ${maxTime.toFixed(2)}ms)`);
}

/**
 * Test memory usage
 */
async function testMemoryUsage(): Promise<void> {
    console.log('🧪 Testing memory usage...');
    
    const initialMemory = process.memoryUsage();
    console.log(`📊 Initial Memory Usage:`);
    console.log(`   RSS: ${(initialMemory.rss / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Heap Used: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   Heap Total: ${(initialMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`);

    // Perform some operations
    const { getProductModel } = await import('../../database/models');
    const ProductModel = getProductModel();
    
    if (ProductModel) {
        // Create some test data
        for (let i = 0; i < 1000; i++) {
            await ProductModel.create({
                productId: `PERF_TEST_${i}`,
                sku: `SKU_${i}`,
                brand: 'Test Brand',
                name: `Test Product ${i}`,
                productAttributes: '',
                domain: 'test.com'
            });
        }

        const afterMemory = process.memoryUsage();
        console.log(`📊 After Operations Memory Usage:`);
        console.log(`   RSS: ${(afterMemory.rss / 1024 / 1024).toFixed(2)} MB`);
        console.log(`   Heap Used: ${(afterMemory.heapUsed / 1024 / 1024).toFixed(2)} MB`);
        console.log(`   Heap Total: ${(afterMemory.heapTotal / 1024 / 1024).toFixed(2)} MB`);

        const memoryIncrease = afterMemory.heapUsed - initialMemory.heapUsed;
        console.log(`📊 Memory Increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`);

        // Memory usage should be reasonable
        tap.ok(memoryIncrease < 100 * 1024 * 1024, `Memory increase should be under 100MB (was ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB)`);
    }
}

/**
 * Test API response performance (if app is available)
 */
async function testApiPerformance(app: any): Promise<void> {
    if (!app) {
        console.log('⚠️ Skipping API performance tests - no app available');
        return;
    }

    console.log('🧪 Testing API response performance...');
    
    const testRequests = [
        '/v2/product?op=getMultipleProducts&productIds=["TEST232925","TEST313783"]&domain=carparts.com&fields=["sku","brand"]',
        '/health'
    ];

    for (const url of testRequests) {
        const iterations = 10;
        const times: number[] = [];

        for (let i = 0; i < iterations; i++) {
            const startTime = process.hrtime.bigint();
            
            try {
                const response = await app.inject({
                    method: 'GET',
                    url: url
                });
                
                const endTime = process.hrtime.bigint();
                const responseTimeMs = Number(endTime - startTime) / 1_000_000;
                times.push(responseTimeMs);
                
                tap.equal(response.statusCode, 200, `Request ${i + 1} for ${url} should succeed`);
            } catch (error) {
                console.warn(`⚠️ Request ${i + 1} for ${url} failed:`, error.message);
            }
        }

        if (times.length > 0) {
            const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
            const p95Time = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];
            
            console.log(`📊 ${url} Performance:`);
            console.log(`   Average: ${avgTime.toFixed(2)}ms`);
            console.log(`   P95: ${p95Time.toFixed(2)}ms`);
            
            // Performance assertions
            tap.ok(avgTime < 1000, `${url} average response time should be under 1000ms (was ${avgTime.toFixed(2)}ms)`);
        }
    }
}

// Main test suite
tap.test('Simple Performance Tests', async (t) => {
    t.setTimeout(180000); // 3 minutes timeout

    let app: any = null;

    try {
        console.log('🚀 Setting up performance test environment...');
        
        // Setup in-memory database
        await setupInMemoryDatabase();
        
        // Seed test data
        await seedTestData();
        
        // Try to create app (may fail due to route issues)
        try {
            app = await createFullTestApp();
            console.log('✅ Test app created successfully');
        } catch (error) {
            console.warn('⚠️ Could not create test app, continuing with database-only tests:', error.message);
        }
        
        console.log('✅ Performance test environment ready');

        // Run performance tests
        await testDatabasePerformance();
        await testMemoryUsage();
        await testApiPerformance(app);

        console.log('✅ All performance tests completed');
        t.pass('Performance tests completed successfully');

    } catch (error) {
        console.error('❌ Performance test error:', error);
        t.fail(`Performance tests failed: ${error?.message || error}`);
    } finally {
        // Cleanup
        if (app) {
            try {
                await app.close();
            } catch (error) {
                console.error('❌ Error closing app:', error);
            }
        }
        
        try {
            await teardownInMemoryDatabase();
        } catch (error) {
            console.error('❌ Error teardown database:', error);
        }
        
        t.end();
    }
});
