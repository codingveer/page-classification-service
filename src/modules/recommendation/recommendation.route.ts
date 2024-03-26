
import { RouteOptions, type FastifyInstance } from 'fastify'
import { recommendationOptions } from './recommendation.options';

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const recommendationRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    // fastify.get('/recommendations/:podName', recommendationOptions);
    fastify.get('/recommendation', recommendationOptions);

    done()
}

export default recommendationRoute;
