import { RouteOptions, type FastifyInstance } from 'fastify'
import { searchOptions } from './search.options'

const searchRouter = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/esearch', searchOptions)

    done()
}

export default searchRouter

