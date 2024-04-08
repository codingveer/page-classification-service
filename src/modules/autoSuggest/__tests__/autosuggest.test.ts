import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const autosuggestAPITests = async (app: FastifyInstance): Promise<void> => {
    test('requests the "/v2/autosuggest" route and checks the status code', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/autosuggest'
        })
        t.equal(response.statusCode, 500, 'returns a status code of 500')
    })

    test('requests the "/v2/autosuggest?q" route and get popular searches', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/autosuggest?q=',
        })  
        t.equal(response.statusCode, 200, 'returns a status code of 200')
    })

    test('requests the "/v2/autosuggest" route and get suggestions for "head"', async (t: Test) => {
        const response = await app.inject({
            method: 'GET',
            url: '/v2/autosuggest?q=head',
        })    
        t.equal(response.statusCode, 200, 'returns a status code of 200')
    })    
}

export default autosuggestAPITests
