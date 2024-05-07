import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const fuzziness = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests search API for fuzzy search when there is minor spelling issue', async (t: Test) => {
        t.plan(1);

        t.test("It should return Spark Plug part for a search of spark plig", async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=spark plig`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(Array.isArray(res.data.products.items), 'res.data.products.items should be an array');
            const [firstProduct = {}] = res.data.products.items;
            t.ok(firstProduct.part.includes("Spark Plug"), "Searched product should have the corrected part name")
        });
    })
}

export default fuzziness