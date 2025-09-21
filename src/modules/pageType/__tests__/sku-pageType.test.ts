import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * SKU-based PageType tests
 * Tests: sku, mm_bp_sku, mm_yb_sku, ymm_sku, ymms_sku, ymmse_sku
 */
const skuPageTypeTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v3/pageType sku', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'sku');
        const sku = assertions.expectAttribute(parsed.results.attributes, 'sku');

        assertions.expectAttributeProperty(sku, 'sku_id');
        assertions.expectAttributeProperty(sku, 'sku_name');
        assertions.expectAttributeProperty(sku, 'sku');
    });

    test('GET /v3/pageType mm_bp_sku Make + Model + Brand + Part + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/camry/bosch/mirror/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'mm_bp_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType mm_yb_sku Make + Model + Year + Brand + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/camry/2019/bosch/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'mm_yb_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType ymm_sku Year + Make + Model + Part + Brand + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/2019/toyota/camry/mirror/bosch/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'ymm_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType ymms_sku Year + Make + Model + Submodel + Part + Brand + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/2019/toyota/camry/le/mirror/bosch/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'ymms_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'submodel');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType ymms_sku Make + Model + Brand + Part + Year + Submodel + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/camry/bosch/mirror/2019/le/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'ymms_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'submodel');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType ymmse_sku Year + Make + Model + Submodel + Engine + Part + Brand + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/2019/toyota/camry/le/2-5l/mirror/bosch/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'ymmse_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'submodel');
        assertions.expectAttribute(parsed.results.attributes, 'engine');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });

    test('GET /v3/pageType ymmse_sku Make + Model + Brand + Part + Year + Submodel + Engine + SKU', async (t: Test) => {
        const request = TestFactory.createPageTypeRequest('/toyota/camry/bosch/mirror/2019/le/2-5l/B000123456');
        const response = await app.inject(request);
        const assertions = TestFactory.createAssertions(t);

        const parsed = assertions.expectSuccess(response, 'ymmse_sku');

        // Verify all expected attributes exist
        assertions.expectAttribute(parsed.results.attributes, 'make');
        assertions.expectAttribute(parsed.results.attributes, 'model');
        assertions.expectAttribute(parsed.results.attributes, 'brand');
        assertions.expectAttribute(parsed.results.attributes, 'part');
        assertions.expectAttribute(parsed.results.attributes, 'year');
        assertions.expectAttribute(parsed.results.attributes, 'submodel');
        assertions.expectAttribute(parsed.results.attributes, 'engine');
        assertions.expectAttribute(parsed.results.attributes, 'sku');
    });
};

export default skuPageTypeTests;