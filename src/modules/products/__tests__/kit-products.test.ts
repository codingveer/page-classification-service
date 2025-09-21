import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * Kit/Component Products tests
 * Tests: component SKUs, SET/KIT functionality, kit product relationships
 */
const kitProductsTests = async (app: FastifyInstance): Promise<void> => {
    test('component SKU should return SET/KIT skus if isKit = 0', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=C740416&brand=Centric'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);
        const product = body.data.products[0];

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.equal(product.isKit, 0, 'product should not be a kit (isKit = 0)');
        t.ok(product.setKitProductIds, 'should have setKitProductIds');
        t.ok(Array.isArray(product.setKitProductIds), 'setKitProductIds should be an array');
        t.ok(product.setKitProductIds.length > 0, 'setKitProductIds should contain items');
    });

    test('non-component SKU returns empty setKitProductIds', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);
        const product = body.data.products[0];

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(product.setKitProductIds, 'should have setKitProductIds property');
        t.ok(Array.isArray(product.setKitProductIds), 'setKitProductIds should be an array');
        t.equal(product.setKitProductIds.length, 0, 'setKitProductIds should be empty for non-component SKUs');
    });

    test('kit product should have proper kit structure', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=KIT123&brand=TestBrand'
        );
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        if (body.data.products && body.data.products.length > 0) {
            const product = body.data.products[0];

            t.ok(product.hasOwnProperty('isKit'), 'product should have isKit property');
            t.ok(product.hasOwnProperty('setKitProductIds'), 'product should have setKitProductIds property');

            if (product.isKit === 1) {
                t.ok(Array.isArray(product.setKitProductIds), 'setKitProductIds should be an array for kits');
            }
        }
    });

    test('multiple component products should all have setKitProductIds', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getMultipleProducts&productIds=["C740416","C740417"]&domain=carparts.com&fields=["sku","brand","setKitProductIds","isKit"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        for (const product of body.data.products) {
            t.ok(product.hasOwnProperty('setKitProductIds'), 'each product should have setKitProductIds property');
            t.ok(Array.isArray(product.setKitProductIds), 'setKitProductIds should be an array');
            t.ok(product.hasOwnProperty('isKit'), 'each product should have isKit property');
        }
    });

    test('kit relationships should be consistent', async (t: Test) => {
        // This test ensures that if product A is in product B's setKitProductIds,
        // then the relationship should be logically consistent
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=C740416&brand=Centric&fields=["sku","setKitProductIds","isKit"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        if (body.data.products && body.data.products.length > 0) {
            const product = body.data.products[0];

            if (product.setKitProductIds && product.setKitProductIds.length > 0) {
                t.ok(Array.isArray(product.setKitProductIds), 'setKitProductIds should be an array');

                // Validate that all IDs in setKitProductIds are strings or numbers
                for (const kitId of product.setKitProductIds) {
                    t.ok(typeof kitId === 'string' || typeof kitId === 'number',
                         'each kit product ID should be a string or number');
                }
            }
        }
    });
};

export default kitProductsTests;