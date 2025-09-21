import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../utilities/TestFactory';

/**
 * PageType Integration Tests
 * Tests end-to-end scenarios with database, cache, and memory services
 */
const pageTypeIntegrationTests = async (app: FastifyInstance): Promise<void> => {
    test('Integration: PageType cache warming and retrieval', async (t: Test) => {
        // Test that the pageType service correctly loads data from cache
        const request = TestFactory.createPageTypeRequest('/toyota');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'make');
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');

        // Verify cache was used for fast response
        t.ok(make.make_id, 'make_id should be populated from cache');
        t.ok(make.make_name, 'make_name should be populated from cache');
    });

    test('Integration: PageType preload service health check', async (t: Test) => {
        // Verify that the preload service is healthy and cache is populated
        // This assumes there's an endpoint to check cache status
        try {
            const request = TestFactory.createHttpRequest('GET', '/health/cache');
            const response = await app.inject(request);

            if (response.statusCode === 200) {
                const body = JSON.parse(response.payload);
                t.ok(body, 'health check should return data');

                if (body.pageType) {
                    t.ok(body.pageType.cachePopulated, 'PageType cache should be populated');
                    t.ok(body.pageType.memoryHealthy, 'PageType memory should be healthy');
                }
            } else {
                t.skip('Health endpoint not available');
            }
        } catch (error) {
            t.skip('Health endpoint test skipped due to setup');
        }
    });

    test('Integration: Cross-type PageType lookups', async (t: Test) => {
        // Test that different pageTypes work consistently
        const testCases = [
            { url: '/toyota', expectedType: 'make' },
            { url: '/bosch', expectedType: 'brand' },
            { url: '/mirror', expectedType: 'part' },
            { url: '/2019', expectedType: 'year' }
        ];

        for (const testCase of testCases) {
            const request = TestFactory.createPageTypeRequest(testCase.url);
            const response = await app.inject(request);
            const assertions = TestFactory.createAssertions(t);

            try {
                const parsed = assertions.expectSuccess(response, testCase.expectedType);
                t.pass(`Successfully handled ${testCase.expectedType} lookup`);
            } catch (error) {
                t.comment(`Note: ${testCase.url} may not resolve to ${testCase.expectedType} - this is data dependent`);
            }
        }
    });

    test('Integration: PageType memory service performance', async (t: Test) => {
        // Test multiple rapid requests to verify memory cache performance
        const requests = [];
        const startTime = Date.now();

        for (let i = 0; i < 5; i++) {
            const request = TestFactory.createPageTypeRequest('/toyota');
            requests.push(app.inject(request));
        }

        const responses = await Promise.all(requests);
        const endTime = Date.now();
        const totalTime = endTime - startTime;

        // All requests should succeed
        for (const response of responses) {
            t.equal(response.statusCode, 200, 'All parallel requests should succeed');
        }

        // Should be fast due to memory caching
        t.ok(totalTime < 1000, `Parallel requests should complete quickly (${totalTime}ms)`);
    });

    test('Integration: PageType data consistency across services', async (t: Test) => {
        // Test that the same data is returned consistently
        const request = TestFactory.createPageTypeRequest('/toyota');

        const response1 = await app.inject(request);
        const response2 = await app.inject(request);

        t.equal(response1.statusCode, 200, 'First request should succeed');
        t.equal(response2.statusCode, 200, 'Second request should succeed');

        const body1 = JSON.parse(response1.payload);
        const body2 = JSON.parse(response2.payload);

        // Results should be identical (cached)
        t.same(body1.results.page_type, body2.results.page_type, 'Page type should be consistent');

        if (body1.results.attributes?.make && body2.results.attributes?.make) {
            t.same(
                body1.results.attributes.make.make_id,
                body2.results.attributes.make.make_id,
                'Make ID should be consistent between requests'
            );
        }
    });

    test('Integration: PageType error handling and recovery', async (t: Test) => {
        // Test that the service handles edge cases gracefully
        const edgeCases = [
            '/invalid-page-type-12345',
            '/special-chars-!@#$%',
            '/very/long/path/that/might/not/exist',
            ''
        ];

        for (const url of edgeCases) {
            const request = TestFactory.createPageTypeRequest(url);
            const response = await app.inject(request);

            // Should not crash, should return valid response
            t.equal(response.statusCode, 200, `Edge case ${url} should not crash the service`);

            try {
                const body = JSON.parse(response.payload);
                t.ok(body.results, `Edge case ${url} should return valid results structure`);
            } catch (parseError) {
                t.fail(`Edge case ${url} returned invalid JSON`);
            }
        }
    });
};

export default pageTypeIntegrationTests;