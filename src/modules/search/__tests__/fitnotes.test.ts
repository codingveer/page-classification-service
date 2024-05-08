import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const fitnotes = async (app: FastifyInstance, baseUrl: string) => {
    test('Tests if hasFitnote and seRequired nodes are true false depending on conditions', async (t: Test) => {
        t.plan(2);

        t.test('it should have hasFitnote node true if fitNote is present and seRequired false when product is fit for input YMM', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=2010%20honda%20civic%20bumper`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.type(res.data, 'object', 'res.data should be an object');
            t.ok(res.data && res.data.products !== undefined, 'res.data should have a "products" property');
            t.type(res.data.products, 'object', 'res.data,products should be an object')
            t.equal(+res.data.products.selectedVehicle.year, 2010, 'Response data should have a selected vehicle year property of what is entered');
            t.equal(res.data.products.selectedVehicle.make, "Honda", 'Response data should have a selected vehicle make property of what is entered');
            t.equal(res.data.products.selectedVehicle.model, "Civic", 'Response data should have a selected vehicle model property of what is entered');
            res.data.products.items.forEach(product => {
                product.fitNotes[0]?.fnotes &&  product.fitNotes[0].fnotes !== ""
                    ? t.equal(product.hasFitNote, true, 'If fnotes is present then hasFitNote is set to true')
                    : t.equal(product.hasFitNote, false, 'If fnotes is not present then hasFitNote is set to false')
                product.fitNotes.length >= 1
                    ? t.equal(product.seRequired, true, 'If fitNotes is present then seRequired is set to true')
                    : t.equal(product.seRequired, false, 'If fitNotes is not present then seRequired is set to false')
            });
        });

        t.test('it should have hasFitnote node false and seREquired false when vehicle is not present (minimum required vehicle is YMM) or the product is not fit for the vehicle', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=bumper%20cover`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.type(res.data, 'object', 'res.data should be an object');
            t.ok(res.data && res.data.products !== undefined, 'res.data should have a "products" property');
            t.type(res.data.products, 'object', 'res.data,products should be an object')
            res.data.products.items.forEach(product => {
                t.equal(product.hasFitNote, false, 'When no ymm is present, hasFitNote should be false')
                t.equal(product.seRequired, false, 'When no ymm is present, seRequired should be false')
            });
        });
    })
}

export default fitnotes