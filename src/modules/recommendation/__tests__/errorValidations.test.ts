import { type Test, test } from 'tap'
import constants from './constants'
import { FastifyInstance } from 'fastify'

const errorValidationTests = async (app: FastifyInstance, baseUrl: string) => {
    test('Error validations', async (t: Test) => {
        t.test('Error validation when invalid pod id is passed',async (t: Test) => {
            const {term} = constants.queryRecommendations
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}nomatch__quy?term=${term}`
            })
            const recommendations =  JSON.parse(response.payload);
    
            t.equal(response.statusCode, 404, 'returns a status code of 404')
            t.equal(recommendations.error, "Not Found", 'returns a not found error')
            t.match(recommendations.message, 'Recommendations pod not found with id:', 'Returns an error message saying pod id not found')
        })

        t.test('Error validation when wrong base url is passed', async (t: Test) => {
            const {term, pod} = constants.queryRecommendations
            const response = await app.inject({
                method: 'GET',
                url: `recomend/${pod}?term=${term}`
            })
            const recommendations =  JSON.parse(response.payload);
    
            t.equal(response.statusCode, 404, 'returns a status code of 404')
            t.equal(recommendations.error, "Not Found", 'returns a not found error')
            t.match(recommendations.message, 'Route GET:/recomend/nomatch_1_query?term=miror not found', 'Returns an error message of entered path not found')
        })
    })
}

export default errorValidationTests

