import { type Test, test } from 'tap'
import constants from '../constants'
import { FastifyInstance } from 'fastify'

const alternativeTests = async (app: FastifyInstance, baseUrl: string) => {
    test('Alternative strategy tests', async (t: Test) => {
        t.test('Get alternative recommendations for an item and validate the strategy',async (t: Test) => {
            const {pod, strategy, itemId} = constants.pdpAlternative
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}${pod}?itemId=${itemId}`
            })
            const recommendations =  JSON.parse(response.payload);
    
            t.equal(response.statusCode, 200, 'returns a status code of 200')
            t.equal(recommendations[0].strategyId, strategy, 'returns a strategy ID of alternative_items')
        })
    })
}

export default alternativeTests

