
import { RouteOptions, type FastifyInstance } from 'fastify'
import { recommendationOptions } from './recommendation.options';

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const recommendationRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/v2/recommendations/:podName', recommendationOptions);

    done()
}

export default recommendationRoute;
