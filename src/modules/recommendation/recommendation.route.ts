
import { RouteOptions, type FastifyInstance } from 'fastify'
import { recommendationOptions } from './recommendation.options';

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const seoRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/recommendation/:podname', recommendationOptions)

    done()
}

export default seoRoute;
