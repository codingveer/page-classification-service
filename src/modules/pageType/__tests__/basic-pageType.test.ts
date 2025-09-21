import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory, TestDataFactory } from '../../../test/utilities/TestFactory';

/**
 * Basic PageType tests - single parameter scenarios
 * Tests: part, make, brand, category
 */
const basicPageTypeTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v3/pageType part', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/mirror');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'part');
        const part = assertions.expectAttribute(parsed.results.attributes, 'part');

        assertions.expectAttributeProperty(part, 'part_id');
        assertions.expectAttributeProperty(part, 'part_name', 'Mirror');
        assertions.expectAttributeProperty(part, 'part', 'mirror');
    });

    test('GET /v3/pageType make', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'make');
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');

        assertions.expectAttributeProperty(make, 'make_id');
        assertions.expectAttributeProperty(make, 'make_name');
        assertions.expectAttributeProperty(make, 'make');
    });

    test('GET /v3/pageType brand', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/bosch');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'brand');
        const brand = assertions.expectAttribute(parsed.results.attributes, 'brand');

        assertions.expectAttributeProperty(brand, 'brand_id');
        assertions.expectAttributeProperty(brand, 'brand_name');
        assertions.expectAttributeProperty(brand, 'brand');
    });

    test('GET /v3/pageType Top Level Category', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/filters');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'category');
        const category = assertions.expectAttribute(parsed.results.attributes, 'category');

        assertions.expectAttributeProperty(category, 'category_id');
        assertions.expectAttributeProperty(category, 'category_name');
        assertions.expectAttributeProperty(category, 'category');
    });

    test('GET /v3/pageType Second Level Category', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/filters/air-filters');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'category');
        const category = assertions.expectAttribute(parsed.results.attributes, 'category');

        assertions.expectAttributeProperty(category, 'category_id');
        assertions.expectAttributeProperty(category, 'category_name');
        assertions.expectAttributeProperty(category, 'category');
        assertions.expectAttributeProperty(category, 'parent_category_name');
        assertions.expectAttributeProperty(category, 'parent_category');
    });
};

export default basicPageTypeTests;