import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const searchSize = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for itemsperpage query parameter', async (t: Test) => {
        t.plan(2);

        t.test('it should return 20 items or less if itemsperpage is not provided', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.items, 'Products should have an "items" property');
            t.equal(res.data.products.items.length, 20, 'Items array should have a length of 15');
        });

        t.test('it should return expected items wrt itemperpage parameter', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&currentpage=1&format=true&itemperpage=25`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.equal(res.data.products.items.length, 25, 'Items array should have a length of 25');
        });
    })
}

export default searchSize