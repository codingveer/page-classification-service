import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const vehiclePrecedence = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests for vehiclePrecedence', async (t: Test) => {
        t.plan(1);

        t.test('search term should take precedence where search term contains vehicle plus non-vehicle keywords', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=2010 toyota camry mirror&vehicle[year]=2012&vehicle[make]=Ford&vehicle[model]=Focus`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');            
            t.ok(res.data, 'Response res should have a "data" property');
            t.ok(res.data.products, 'Response data should have a "products" property');
            t.equal(+res.data.products.selectedVehicle.year, 2010, 'Response data should have a selected vehicle year property of what is entered');
            t.equal(res.data.products.selectedVehicle.make, "Toyota", 'Response data should have a selected vehicle make property of what is entered');
            t.equal(res.data.products.selectedVehicle.model, "Camry", 'Response data should have a selected vehicle model property of what is entered');
        });

    })
}

export default vehiclePrecedence