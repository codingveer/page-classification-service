import { type FastifyInstance } from 'fastify'
import { type Test, test } from 'tap'

const itemRelatedTests = async (app: FastifyInstance): Promise<void> => {
    test('requests the "/items" route and checks the status code', async (t: Test) => {
        // t.teardown(() => app.close())
        const response = await app.inject({
            method: 'GET',
            url: '/items'
        })
        t.equal(response.statusCode, 201, 'returns a status code of 200')
    })

    test('requests the "/item:id" route and get one document', async (t: Test) => {
        // t.teardown(() => app.close())
        const response = await app.inject({
            method: 'GET',
            url: '/item/2'
        })
        t.equal(response.statusCode, 200, 'returns a status code of 200')
    })
}

export default itemRelatedTests
