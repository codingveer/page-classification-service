import { type FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { TestFactory } from '../../../test/utilities/TestFactory';

/**
 * Basic Products API tests
 * Tests: getMultipleProducts, getProductDetails, basic vehicle info
 */
const basicProductsTests = async (app: FastifyInstance): Promise<void> => {
    test('GET /v2/product getMultipleProducts with vehicle info', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&vehicle[year]=2010&vehicle[make]=Jeep&vehicle[model]=Commander&domain=carparts.com&fields=["sku","brand","attr"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');
        t.equal(body.data.products.length, 2, 'should return 2 products');
    });

    test('GET /v2/product getProductDetails with vehicle info', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.equal(body.data.products.length, 1, 'should return 1 product');
    });

    test('GET /v2/product selectedVehicle fields should match', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);
        const product = body.data.products[0];

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.has(product.selectedVehicle, { year: '2011', make: 'Honda', model: 'Civic' }, 'selectedVehicle should match provided vehicle info');
    });

    test('GET /v2/product response should have specific sku and brand', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&vehicle[year]=2010&vehicle[make]=Jeep&vehicle[model]=Commander&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.equal(body.data.products.length, 1, 'should return 1 product');

        for (const product of body.data.products) {
            t.equal(product.sku, 'HD43ER', 'product sku should match requested sku');
            t.equal(product.brand, 'Kool Vue', 'product brand should match requested brand');
        }
    });

    test('selectedVehicle should not exist without vehicle info (getProductDetails)', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getProductDetails&domain=carparts.com&sku=HD43ER&brand=Kool Vue'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);
        const product = body.data.products[0];

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.notOk(product.selectedVehicle, 'selectedVehicle should not exist without vehicle parameters');
    });

    test('selectedVehicle should not exist without vehicle info (getMultipleProducts)', async (t: Test) => {
        const request = TestFactory.createHttpRequest(
            'GET',
            '/v2/product?op=getMultipleProducts&productIds=["232925","313783"]&domain=carparts.com&fields=["sku","brand","attr"]'
        );
        const response = await app.inject(request);
        const body = JSON.parse(response.payload);

        t.equal(response.statusCode, 200, 'statusCode should be 200');
        t.ok(body.data.products, 'should have products data');

        for (const product of body.data.products) {
            t.notOk(product.selectedVehicle, 'selectedVehicle should not exist without vehicle parameters');
        }
    });
};

export default basicProductsTests;