import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';
import { encode } from '../search.helpers';

const productUri = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for productUri field', async (t: Test) => {
        t.plan(4);

        t.test("fit vehicle case - productUri should start with '/details' and should contain vehicle", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&vehicle[year]=2015&vehicle[make]=Dodge&vehicle[model]=Charger`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.productUri, `/details/Dodge/Charger/${encode(firstProduct.brand)}/${encode(
                firstProduct.part
            )}/2015/${encode(firstProduct.sku)}.html`, "Uri should match the given format")
        });

        t.test("fit vehicle case (ymms) - productUri should start with '/details' and should contain vehicle", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&vehicle[year]=2015&vehicle[make]=Honda&vehicle[model]=Civic&vehicle[submodel]=DX`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.productUri, `/details/Honda/Civic/${encode(firstProduct.brand)}/${encode(
                firstProduct.part
            )}/2015/DX/${encode(firstProduct.sku)}.html`, "Uri should match the given format")
        });

        t.test("fit vehicle case (ymmscl) - productUri should start with '/details' and should contain vehicle", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&vehicle[year]=2015&vehicle[make]=Honda&vehicle[model]=Civic&vehicle[submodel]=DX&vehicle[cylinders]=4&vehicle[liter]=1.8`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.productUri, `/details/Honda/Civic/${encode(firstProduct.brand)}/${encode(
                firstProduct.part
            )}/2015/DX/4_Cyl_1-dot-8L/${encode(firstProduct.sku)}.html`, "Uri should match the given format")
        });

        t.test("no vehicle case - productUri should not start with '/details' and should not contain vehicle", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.notOk(firstProduct.productUri.startsWith("/details"), 'productUri should not start with "/details"');
        });

    })
}

export default productUri