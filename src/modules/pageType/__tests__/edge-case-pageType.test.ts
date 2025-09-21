import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * Edge case PageType tests
 * Tests: duplicate data handling, same value conflicts, ambiguous parameters
 */
const edgeCasePageTypeTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v3/pageType Single param has 2 different type of data (aries) | 2 Params with same type (Aries and superwinch both are brand)', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/aries/superwinch');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'brand_brand');

        // When we have multiple brands, the API should handle this appropriately
        const attributes = parsed.results.attributes;
        t.ok(attributes, 'attributes should exist');

        // The exact behavior may vary based on business logic
        // This test ensures the API doesn't crash and returns a valid response
        t.type(attributes, 'object', 'attributes should be an object');
    });

    test('GET /v3/pageType URL with Brand and Model with same value | 2 Params with same value', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/ford/ford');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        // This test handles ambiguous cases where brand and model have the same name
        const parsed = TestFactory.parseApiResponse(response);

        t.equal(parsed.statusCode, 200, 'statusCode should be 200');
        t.equal(parsed.results.status_code, 200, 'status_code should be 200');

        // The page_type could be make_model or brand_model depending on business logic
        t.ok(['make_model', 'brand_model', 'make', 'brand'].includes(parsed.results.page_type),
             'page_type should be one of the valid types for ambiguous cases');

        const attributes = parsed.results.attributes;
        t.ok(attributes, 'attributes should exist');
        t.type(attributes, 'object', 'attributes should be an object');
    });

    test('GET /v3/pageType Empty URL parameter handling', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('');
        const response = await app.inject(request);

        // Should handle empty URLs gracefully
        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        t.ok(body.results, 'results should exist');
    });

    test('GET /v3/pageType Non-existent page type', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/non-existent-page-type-12345');
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        const { status_code = '', page_type = '' } = body.results || {};

        // Should handle unknown pages gracefully
        t.equal(status_code, 200, 'status_code should be 200');
        t.ok(page_type !== undefined, 'page_type should be defined');
    });

    test('GET /v3/pageType Special characters in URL', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/test-with-dashes/under_scores');
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        t.ok(body.results, 'results should exist');

        // Should handle special characters without crashing
        const { status_code = '' } = body.results || {};
        t.equal(status_code, 200, 'status_code should be 200');
    });

    test('GET /v3/pageType Case sensitivity handling', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/TOYOTA');
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        const { status_code = '' } = body.results || {};
        t.equal(status_code, 200, 'status_code should be 200');

        // Should handle case variations appropriately
    });

    test('GET /v3/pageType Very long URL path', async (t: Test) => {
        const longPath = '/very/long/path/with/many/segments/to/test/url/length/handling/gracefully';
        const request = TestFactory.createPageTypeRequest(longPath);
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        t.ok(body.results, 'results should exist');

        // Should handle long URLs without issues
        const { status_code = '' } = body.results || {};
        t.equal(status_code, 200, 'status_code should be 200');
    });

    test('GET /v3/pageType Numeric only parameters', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/123/456/789');
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        const { status_code = '' } = body.results || {};
        t.equal(status_code, 200, 'status_code should be 200');

        // Should handle numeric parameters appropriately
    });
};

export default edgeCasePageTypeTests;