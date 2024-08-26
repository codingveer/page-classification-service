import { RouteOptions, type FastifyInstance } from 'fastify'
import { searchOptions } from './compositeSearch.options'

const compositeSearchRoute = (
    fastify: FastifyInstance, 
    options: RouteOptions, 
    done: () => void
): void => {
    fastify.get('/v2/search', searchOptions),

    done()
}

export default compositeSearchRoute;

