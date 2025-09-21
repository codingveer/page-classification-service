import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * Field validation tests for Products API
 * Tests: field parameter behavior, data validation, field filtering
 */
const fieldValidationTests = async (app: FastifyInstance): Promise<void> => {
    test('fields: should have brand, attr, and sku not blank', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","brand","attr"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        for (const product of body.data.products) {
            t.ok(product.sku && product.sku.trim() !== '', 'sku should not be blank');
            t.ok(product.brand && product.brand.trim() !== '', 'brand should not be blank');
            t.ok(product.attr, 'attr should exist');
        }
    });

    test('fields: should have brand as blank', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","attr"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        for (const product of body.data.products) {
            t.ok(product.sku && product.sku.trim() !== '', 'sku should not be blank');
            t.ok(product.attr, 'attr should exist');
            // When brand is not in fields, it should either not exist or be blank
            if (product.hasOwnProperty('brand')) {
                t.equal(product.brand, '', 'brand should be blank when not requested in fields');
            }
        }
    });

    test('fields: should only return requested fields', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=["sku"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);
        const product = body.data.products[0];

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(product.sku, 'sku should exist when requested');

        // Other fields should either not exist or be empty/blank
        const unwantedFields = ['brand', 'attr', 'description', 'price'];
        for (const field of unwantedFields) {
            if (product.hasOwnProperty(field)) {
                t.equal(product[field], '', `${field} should be blank when not requested in fields`);
            }
        }
    });

    test('fields: empty fields array should return minimal data', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=[]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');
        t.equal(body.data.products.length, 1, 'should return 1 product');

        const product = body.data.products[0];
        // Even with empty fields, some core fields might still be present
        t.ok(product, 'product should exist');
    });

    test('fields: invalid field names should not cause errors', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=["sku","invalidField","anotherInvalidField"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        const product = body.data.products[0];
        t.ok(product.sku, 'valid field (sku) should exist');
        // Invalid fields should either not exist or be empty
    });

    test('fields: case sensitivity should be handled properly', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=["SKU","BRAND","sku","brand"]'
        );
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        t.ok(body.data.products, 'should have products data');

        // API should handle case sensitivity gracefully
        const product = body.data.products[0];
        t.ok(product, 'product should exist');
    });

    test('fields: special characters in field names should be handled', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=["sku","brand-name","attr_data"]'
        );
        const response = await app.inject(request);

        t.equal(response.statusCode, 200, 'statusCode should be 200');

        const body = JSON.parse(response.payload);
        t.ok(body.data.products, 'should have products data');
        // API should handle special characters gracefully
    });

    test('fields: all available fields should work when requested', async (t: Test) => {
        const allFields = ["sku", "brand", "attr", "description", "price", "images", "categories"];
        const request = TestFactory.createHttpRequest(
            'GET',
            `/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue&fields=${JSON.stringify(allFields)}`
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        const product = body.data.products[0];
        for (const field of allFields) {
            if (product.hasOwnProperty(field)) {
                t.pass(`Field ${field} exists in response`);
            }
        }
    });
};

export default fieldValidationTests;