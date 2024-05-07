import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const basicTest = async (app: FastifyInstance, baseUrl: string) => {
    test('Basic search related tests', async (t: Test) => {
        t.plan(2);

        t.test('should return an object containing "products" field', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.type(res.data, 'object', 'res.data should be an object');
            t.ok(res.data && res.data.products !== undefined, 'res.data should have a "products" property');
            t.type(res.data.products, 'object', 'res.data,products should be an object')
        });

        t.test('should not have empty field values', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            for (const key in res.data.products) {
                t.not(res.data.products[key], null, `${key} should not be null`);
            }
        });
    })
}

export default basicTest