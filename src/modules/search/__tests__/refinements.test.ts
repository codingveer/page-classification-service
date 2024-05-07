import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const refinements = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for refinements', async (t: Test) => {
        t.plan(2);

        t.test('it should have refinements field', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products.refinements, 'Response data should have a "products" property which has refinements');
        });

        t.test('it should have two fields in refinements', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&currentpage=1&format=true&itemperpage=25`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products.refinements.available, 'Response data should have a "products" property which has refinements with available property');
            t.ok(res.data.products.refinements.selected, 'Response data should have a "products" property which has refinements with selected property');
        });
    })
}

export default refinements