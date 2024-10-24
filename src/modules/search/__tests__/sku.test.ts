import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const skuSearch = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for Sku search', async (t: Test) => {
        t.plan(2);

        t.test('searched sku should on top in items array if SKU/part fit the vehicle', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=REPH282134&vehicle[year]=2011&vehicle[make]=Honda&vehicle[model]=Civic`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            t.equal(res.data.products.items[0].sku, "REPH282134", "Searched sku should match with the first product's sku")
        });

        t.test('searched sku should on top in items array', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=rbg017501`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            t.equal(res.data.products.items[0].sku, "RBG017501", "Searched sku should match with the first product's sku")
        });
        // TODO: Uncomment this once NLU endpoint is fixed by constructor
        // t.test('searched sku should on top in items array', async (t: Test) => {
        //     const response = await app.inject({
        //         method: 'GET',
        //         url: `${baseUrl}?q=SET-HD56ER`
        //     })
        //     const res = JSON.parse(response.payload);
        //     t.equal(response.statusCode, 200, 'should return status 200');
        //     t.ok(res.data, 'Response res should have a "data" property');
        //     t.ok(res.data.products, 'Response data should have a "products" property');
        //     t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
        //     t.equal(res.data.products.items[0].sku, "SET-HD56ER", "Searched sku should match with the first product's sku")
        // });
    })
}

export default skuSearch