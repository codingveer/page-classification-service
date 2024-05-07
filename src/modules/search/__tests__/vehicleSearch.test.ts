import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const vehicleSearch = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests vehicle related flow', async (t: Test) => {
        t.plan(2);

        t.test('(no ymm + non-ymm keyword) : searchKeyword should not be changed', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?format=true&q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.equal(res.data.products.searchKeyword, 'mirror', 'Search keyword should be unchanged')
        });

        t.test('(all ymm + non-ymm keyword present) : respective ymm data should be present under refinements', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?format=true&q=2010 honda civic mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.equal(res.data.products.searchKeyword, '2010 honda civic mirror', 'Search keyword should be the same as what was typed')
        });
    })
}

export default vehicleSearch