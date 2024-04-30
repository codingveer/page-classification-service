import { FastifyInstance } from 'fastify';
import { type Test, test } from 'tap';

const exceptionRulesForRefinements = async (app: FastifyInstance, baseUrl: string) => {
    test("Tests all the exception rules for refinement unselecting logic (INS-412, 414, 387 and 480)", async (t: Test) => {
        t.plan(1)

        t.test('rule (If single ref is selected due to QM and remaining free text is "" and refinement is not selected in input and vehicle is not selected then link should be "/" (part case))', async (t: Test) => {
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}?q=mirror&vehicle[year]=2010&vehicle[make]=Honda&vehicle[model]=Civic&refinements[Part]=Mirror`
            })
            const res = JSON.parse(response.payload);
            t.equal(response.statusCode, 200, 'should return status 200');
            t.ok(res.data, 'Response res should have a "data" property');
            const partRefinement = res.data.products.refinements.selected.find(refinement => refinement.name === 'Part')
            t.equal(partRefinement.link, '/vehicle/2010/Honda/Civic', 'Part refinement should redirect to VLP when no brand is present')
        });
    })
}

export default exceptionRulesForRefinements