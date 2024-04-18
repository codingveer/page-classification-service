import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const pageNumberSearch = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for currentpage', async (t: Test) => {
        t.plan(4);

        t.test('it should get items from page 1 if currentpage is not provided', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.pagination, 'Products should have an "items" property which has pagination');
            t.equal(res.data.products.pagination.currentPage, 1, 'When no currentpage is passed, first page is returned');
        });

        t.test('it should result in error if currentpage is provided as 0', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&currentpage=0`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 400, 'should return status 200');            
            t.ok(res.message, 'An error object is present');
        });

        t.test('it should result in error if currentpage is provided as string', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&currentpage=ten`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 400, 'should return status 200');            
            t.ok(res.message, 'An error object is present');
        });

        t.test('it should get items from provided currentpage', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&currentpage=10&format=true`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.pagination, 'Products should have an "items" property which has pagination');
            t.equal(res.data.products.pagination.currentPage, 10, 'When a currentpage is passed, given page is returned');
        });
    })
}

export default pageNumberSearch