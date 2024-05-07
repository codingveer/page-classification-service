import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const mfrNumber = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests if isPlBrand is false and vehicle not locked then prepend mfrNumber on skuTitle', async (t: Test) => {
        t.plan(5);

        t.test("it should append mfrNumber to branded sku's", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=centric`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.isPlBrand, false, "Searched brand's product should not be private label brand")
            t.ok(firstProduct.skuTitle.includes(firstProduct.mfrNumber), "Searched brand's product should not be private label brand")
        });

        t.test("it should not append mfrNumber if skuTitle already includes mfrNumber", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=Cooling_Fan_Assembly&itemsperpage=15&refinements[brand]=Item_Auto`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.isPlBrand, false, "Searched brand's product should not be private label brand")
            const count = (
                firstProduct.skuTitle.match(
                    new RegExp(firstProduct.mfrNumber, "g")
                ) || []
            ).length;
            t.equal(count, 1, "Product title should have mfrNumber only once")
        });

        t.test("it should append mfrNumber when vehicle is not locked completely", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=Window_Motor&itemsperpage=15&refinements[brand]=Dorman&vehicle[make]=Ford&vehicle[model]=F-150`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.isPlBrand, false, "Searched brand's product should not be private label brand")
            t.ok(firstProduct.skuTitle.includes(firstProduct.mfrNumber), "Searched product's title should include mfrNumber") 
        });

        t.test("it should not append mfrNumber to private sku's", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=Kool%20Vue`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.isPlBrand, true, "Searched brand's product should be private label brand") 
        });

        t.test("it should not append mfrNumber when vehicle is locked completely and even it is has branded sku's", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?vehicle[year]=2004&vehicle[make]=Dodge&vehicle[model]=Ram%201500&refinements[brand]=Dorman&q=Bumper%20clip`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            const [firstProduct = {}] = res.data.products.items;
            t.equal(firstProduct.isPlBrand, false, "Searched brand's product should be private label brand")
        });
    })
}

export default mfrNumber