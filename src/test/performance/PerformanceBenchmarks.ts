import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../utilities/TestFactory';

/**
 * Performance Benchmarks
 * Tests response times, memory usage, and throughput
 */
const performanceBenchmarks = async (app: FastifyInstance): Promise<void> => {
    test('Performance: PageType response time benchmark', async (t: Test) => {
        const testUrls = ['/toyota', '/bosch', '/mirror', '/2019/toyota/camry'];
        const iterations = 10;
        const results: number[] = [];

        for (const url of testUrls) {
            const times: number[] = [];

            for (let i = 0; i < iterations; i++) {
                const startTime = process.hrtime.bigint();
                const request = TestFactory.createPageTypeRequest(url);
                const response = await app.inject(request);
                const endTime = process.hrtime.bigint();

                const responseTimeMs = Number(endTime - startTime) / 1_000_000;
                times.push(responseTimeMs);

                t.equal(response.statusCode, 200, `Request ${i + 1} for ${url} should succeed`);
            }

            const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
            const p95Time = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];

            results.push(avgTime);

            t.comment(`${url}: Avg ${avgTime.toFixed(2)}ms, P95 ${p95Time.toFixed(2)}ms`);

            // Performance assertions - adjust thresholds based on requirements
            t.ok(avgTime < 200, `${url} average response time should be under 200ms (was ${avgTime.toFixed(2)}ms)`);
            t.ok(p95Time < 500, `${url} P95 response time should be under 500ms (was ${p95Time.toFixed(2)}ms)`);
        }

        const overallAvg = results.reduce((a, b) => a + b, 0) / results.length;
        t.comment(`Overall average response time: ${overallAvg.toFixed(2)}ms`);
    });

    test('Performance: Products API response time benchmark', async (t: Test) => {
        const testRequests = [
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue',
            '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","brand"]'
        ];
        const iterations = 5;

        for (const url of testRequests) {
            const times: number[] = [];

            for (let i = 0; i < iterations; i++) {
                const startTime = process.hrtime.bigint();
                const request = TestFactory.createHttpRequest('GET', url);
                const response = await app.inject(request);
                const endTime = process.hrtime.bigint();

                const responseTimeMs = Number(endTime - startTime) / 1_000_000;
                times.push(responseTimeMs);

                t.equal(response.statusCode, 200, `Products request ${i + 1} should succeed`);
            }

            const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
            const p95Time = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];

            t.comment(`Products API: Avg ${avgTime.toFixed(2)}ms, P95 ${p95Time.toFixed(2)}ms`);

            // Products API might be slower due to database queries
            t.ok(avgTime < 1000, `Products API average response time should be under 1000ms (was ${avgTime.toFixed(2)}ms)`);
        }
    });

    test('Performance: Concurrent request handling', async (t: Test) => {
        const concurrentRequests = 20;
        const url = '/toyota';

        const startTime = process.hrtime.bigint();

        const requests = Array.from({ length: concurrentRequests }, () => {
            const request = TestFactory.createPageTypeRequest(url);
            return app.inject(request);
        });

        const responses = await Promise.all(requests);
        const endTime = process.hrtime.bigint();

        const totalTimeMs = Number(endTime - startTime) / 1_000_000;
        const avgTimePerRequest = totalTimeMs / concurrentRequests;

        // All requests should succeed
        let successCount = 0;
        for (const response of responses) {
            if (response.statusCode === 200) {
                successCount++;
            }
        }

        t.equal(successCount, concurrentRequests, 'All concurrent requests should succeed');
        t.comment(`${concurrentRequests} concurrent requests completed in ${totalTimeMs.toFixed(2)}ms`);
        t.comment(`Average time per request: ${avgTimePerRequest.toFixed(2)}ms`);

        // Should handle concurrent requests efficiently
        t.ok(totalTimeMs < 2000, `Concurrent requests should complete within 2 seconds (was ${totalTimeMs.toFixed(2)}ms)`);
    });

    test('Performance: Memory usage stability', async (t: Test) => {
        // Force garbage collection if available
        if (global.gc) {
            global.gc();
        }

        const initialMemory = process.memoryUsage();
        const iterations = 50;

        // Perform multiple operations
        for (let i = 0; i < iterations; i++) {
            const requests = [
                TestFactory.createPageTypeRequest('/toyota'),
                TestFactory.createPageTypeRequest('/bosch/mirror'),
                TestFactory.createHttpRequest('GET', '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue')
            ];

            const responses = await Promise.all(requests.map(req => app.inject(req)));

            // Verify responses
            for (const response of responses) {
                t.equal(response.statusCode, 200, `Iteration ${i + 1} requests should succeed`);
            }
        }

        // Force garbage collection if available
        if (global.gc) {
            global.gc();
        }

        const finalMemory = process.memoryUsage();

        const heapGrowth = finalMemory.heapUsed - initialMemory.heapUsed;
        const heapGrowthMB = heapGrowth / (1024 * 1024);

        t.comment(`Initial heap: ${(initialMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
        t.comment(`Final heap: ${(finalMemory.heapUsed / 1024 / 1024).toFixed(2)}MB`);
        t.comment(`Heap growth: ${heapGrowthMB.toFixed(2)}MB`);

        // Memory growth should be reasonable
        t.ok(heapGrowthMB < 50, `Memory growth should be under 50MB after ${iterations} iterations (was ${heapGrowthMB.toFixed(2)}MB)`);
    });

    test('Performance: Cache hit ratio verification', async (t: Test) => {
        // Test that subsequent requests are served from cache
        const url = '/toyota';
        const warmupRequests = 3;
        const testRequests = 10;

        // Warmup requests
        for (let i = 0; i < warmupRequests; i++) {
            const request = TestFactory.createPageTypeRequest(url);
            await app.inject(request);
        }

        // Measure cache performance
        const times: number[] = [];
        for (let i = 0; i < testRequests; i++) {
            const startTime = process.hrtime.bigint();
            const request = TestFactory.createPageTypeRequest(url);
            const response = await app.inject(request);
            const endTime = process.hrtime.bigint();

            const responseTimeMs = Number(endTime - startTime) / 1_000_000;
            times.push(responseTimeMs);

            t.equal(response.statusCode, 200, `Cache test request ${i + 1} should succeed`);
        }

        const avgCacheTime = times.reduce((a, b) => a + b, 0) / times.length;
        const maxCacheTime = Math.max(...times);

        t.comment(`Cache performance - Avg: ${avgCacheTime.toFixed(2)}ms, Max: ${maxCacheTime.toFixed(2)}ms`);

        // Cached requests should be very fast
        t.ok(avgCacheTime < 50, `Cached requests should average under 50ms (was ${avgCacheTime.toFixed(2)}ms)`);
        t.ok(maxCacheTime < 100, `Max cached request time should be under 100ms (was ${maxCacheTime.toFixed(2)}ms)`);
    });
};

export default performanceBenchmarks;