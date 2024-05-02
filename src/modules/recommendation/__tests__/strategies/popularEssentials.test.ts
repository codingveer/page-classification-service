import { type Test, test } from 'tap'
import constants from '../constants'
import { FastifyInstance } from 'fastify'

const popularEssentialTests = async (app: FastifyInstance, baseUrl: string) => {
    test('Popular Essentials strategy tests', async (t: Test) => {
        t.test('Get popular essentials recommendation for a part and validate the strategy',async (t: Test) => {
            const {pod, strategy, part} = constants.filteredEssentials
            const response = await app.inject({
                method: 'GET',
                url: `${baseUrl}${pod}?filters[Part]=${part}&filters[privatelabel]=True`
            })
            const recommendations =  JSON.parse(response.payload);
    
            t.equal(response.statusCode, 200, 'returns a status code of 200')
            t.equal(recommendations[0].strategyId, strategy, 'returns a strategy ID of filtered_items')
            t.equal(recommendations[0].part, part, 'returns the part name which was sent as filter')
        })
    })
}

export default popularEssentialTests

