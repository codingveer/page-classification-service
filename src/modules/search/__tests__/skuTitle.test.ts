import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const skuTitle = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for Sku Title in SERP API', async (t: Test) => {
        t.plan(4);

        t.test('universal fit + vehicle (skuTitle should not start with mfrNumber)', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=RB982008&vehicle[year]=2010&vehicle[make]=Honda&vehicle[model]=Civic`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            for (const item of res.data.products.items) {
                t.type(item, 'object', 'each item should be an object');
                t.ok(item.skuTitle, 'each item should have a "skuTitle" property');
                const mfrNumber = item.mfrNumber;
                t.notMatch(item.skuTitle, new RegExp(`^${mfrNumber}`), `skuTitle should not start with ${mfrNumber}`);
            }
        });

        t.test('universal fit + no vehicle (skuTitle should start with mfrNumber)', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=RS28150008`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            for (const item of res.data.products.items) {
                t.type(item, 'object', 'each item should be an object');
                t.ok(item.skuTitle, 'each item should have a "skuTitle" property');
                const mfrNumber = item.mfrNumber;
                t.notMatch(item.skuTitle, new RegExp(`^${mfrNumber}`), `skuTitle should not start with ${mfrNumber}`);
            }
        });

        t.test('direct fit + vehicle (skuTitle should not start with mfrNumber)', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=34201493&vehicle[cylinders]=4&vehicle[liter]=2%2E5&vehicle[submodel]=Base&vehicle[model]=Comanche&vehicle[make]=Jeep&vehicle[year]=1992`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            for (const item of res.data.products.items) {
                t.type(item, 'object', 'each item should be an object');
                t.ok(item.skuTitle, 'each item should have a "skuTitle" property');
                const mfrNumber = item.mfrNumber;
                t.notMatch(item.skuTitle, new RegExp(`^${mfrNumber}`), `skuTitle should not start with ${mfrNumber}`);
            }
        });

        t.test('direct fit + no vehicle (skuTitle should start with mfrNumber)', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=34201493`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            for (const item of res.data.products.items) {
                t.type(item, 'object', 'each item should be an object');
                t.ok(item.skuTitle, 'each item should have a "skuTitle" property');
                const mfrNumber = item.mfrNumber;
                t.notMatch(item.skuTitle, new RegExp(`^${mfrNumber}`), `skuTitle should not start with ${mfrNumber}`);
            }
        });

    })
}

export default skuTitle