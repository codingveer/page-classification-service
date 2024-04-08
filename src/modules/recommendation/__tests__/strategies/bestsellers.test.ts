import { type Test, test } from 'tap'
import constants from '../constants'
import { FastifyInstance } from 'fastify'

const bestsellersTests = async (app: FastifyInstance, baseUrl: string) => {
    test('Bestsellers strategy tests', async (t: Test) => {
        t.test('Get recommendations for Bestsellers and validate the strategy',async (t: Test) => {
            console.log('env', process.env.CONSTRUCTOR_PROD_API_KEY)

            const {strategy} = constants.bestsellers
            const response = await app.inject({
                method: 'GET',
                url: `/v2/recommendations/bestsellers`
            })
            const recommendations =  JSON.parse(response.payload)
    
            t.equal(response.statusCode, 200, 'returns a status code of 200')
            t.equal(recommendations[0].strategyId, strategy , 'returns a strategy ID of bestsellers')
        })
    })
}

export default bestsellersTests

