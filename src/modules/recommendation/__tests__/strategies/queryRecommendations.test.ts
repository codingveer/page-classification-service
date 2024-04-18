import { type Test, test } from 'tap'
import constants from '../constants'
import { FastifyInstance } from 'fastify'

const queryRecommendationsTests = async (app: FastifyInstance, baseUrl: string) => {
    test('Query Recommendations strategy tests', async (t: Test) => {
        t.test('Get query recommendation for a misspelled part and validate the strategy',async (t: Test) => {
            const {pod, strategy, term} = constants.queryRecommendations
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}${pod}?term=${term}`
            })
            const recommendations =  JSON.parse(response.payload);
    
            t.equal(response.statusCode, 200, 'returns a status code of 200')
            t.equal(recommendations[0].strategyId, strategy, 'returns a strategy ID of query_recommendations')
            t.equal(recommendations[0].part, term, 'returns the part name which is closer to Mirror')
        })
    })
}

export default queryRecommendationsTests

