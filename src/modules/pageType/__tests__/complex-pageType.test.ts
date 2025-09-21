import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * Complex PageType tests - multi-parameter scenarios
 * Tests: make_part, brand_part, make_model_part, year_make_model, year_make_model_part
 */
const complexPageTypeTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v3/pageType make_part', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/mirror');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'make_part');

        // Check make attributes
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttributeProperty(make, 'make_id');
        assertions.expectAttributeProperty(make, 'make_name');
        assertions.expectAttributeProperty(make, 'make');

        // Check part attributes
        const part = assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttributeProperty(part, 'part_id');
        assertions.expectAttributeProperty(part, 'part_name');
        assertions.expectAttributeProperty(part, 'part');
    });

    test('GET /v3/pageType brand_part', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/bosch/mirror');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'brand_part');

        // Check brand attributes
        const brand = assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttributeProperty(brand, 'brand_id');
        assertions.expectAttributeProperty(brand, 'brand_name');
        assertions.expectAttributeProperty(brand, 'brand');

        // Check part attributes
        const part = assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttributeProperty(part, 'part_id');
        assertions.expectAttributeProperty(part, 'part_name');
        assertions.expectAttributeProperty(part, 'part');
    });

    test('GET /v3/pageType make_model_part', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/camry/mirror');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'make_model_part');

        // Check make attributes
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttributeProperty(make, 'make_id');
        assertions.expectAttributeProperty(make, 'make_name');
        assertions.expectAttributeProperty(make, 'make');

        // Check model attributes
        const model = assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttributeProperty(model, 'model_id');
        assertions.expectAttributeProperty(model, 'model_name');
        assertions.expectAttributeProperty(model, 'model');

        // Check part attributes
        const part = assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttributeProperty(part, 'part_id');
        assertions.expectAttributeProperty(part, 'part_name');
        assertions.expectAttributeProperty(part, 'part');
    });

    test('GET /v3/pageType year_make_model', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/2019/toyota/camry');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'year_make_model');

        // Check year attributes
        const year = assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttributeProperty(year, 'year_id');
        assertions.expectAttributeProperty(year, 'year_name');
        assertions.expectAttributeProperty(year, 'year');

        // Check make attributes
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttributeProperty(make, 'make_id');
        assertions.expectAttributeProperty(make, 'make_name');
        assertions.expectAttributeProperty(make, 'make');

        // Check model attributes
        const model = assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttributeProperty(model, 'model_id');
        assertions.expectAttributeProperty(model, 'model_name');
        assertions.expectAttributeProperty(model, 'model');
    });

    test('GET /v3/pageType year_make_model_part', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/2019/toyota/camry/mirror');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'year_make_model_part');

        // Check year attributes
        const year = assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttributeProperty(year, 'year_id');
        assertions.expectAttributeProperty(year, 'year_name');
        assertions.expectAttributeProperty(year, 'year');

        // Check make attributes
        const make = assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttributeProperty(make, 'make_id');
        assertions.expectAttributeProperty(make, 'make_name');
        assertions.expectAttributeProperty(make, 'make');

        // Check model attributes
        const model = assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttributeProperty(model, 'model_id');
        assertions.expectAttributeProperty(model, 'model_name');
        assertions.expectAttributeProperty(model, 'model');

        // Check part attributes
        const part = assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttributeProperty(part, 'part_id');
        assertions.expectAttributeProperty(part, 'part_name');
        assertions.expectAttributeProperty(part, 'part');
    });
};

export default complexPageTypeTests;