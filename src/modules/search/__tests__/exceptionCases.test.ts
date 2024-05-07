import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const exceptionCases = async (app: FastifyInstance, baseUrl: string) => {
    test('Test for the exeption entries in the search term', async (t: Test) => {
        t.plan(3);

        t.test('it should not have a property name model in selectedVehicle property in the response', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=vue`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.selectedVehicle, 'Products should have an "items" property which has selectedVehicle');
            t.notOk(res.data.products.selectedVehicle.model, 'No model present');
        });

        t.test('it should not have a property name model in selectedVehicle property in the response when a brand like kool vue is searched', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=kool vue`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.selectedVehicle, 'Products should have an "items" property which has selectedVehicle');
            t.notOk(res.data.products.selectedVehicle.model, 'No model present');
        });

        t.test('it should not have a property name model in selectedVehicle property in the response.', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=edge`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.ok(res.data.products.selectedVehicle, 'Products should have an "items" property which has selectedVehicle');
            t.notOk(res.data.products.selectedVehicle.model, 'No model present');
        });
    })
}

export default exceptionCases