
import { RouteOptions, type FastifyInstance } from 'fastify'
import { searchOptions } from './search.options'

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const searchRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/search', searchOptions)

    done()
}

export default searchRoute
