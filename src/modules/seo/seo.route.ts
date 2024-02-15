
import { RouteOptions, type FastifyInstance } from 'fastify'
import { seoOptions } from './seo.options'

/**
 * 
 * @param fastify 
 * @param options 
 * @param done 
 */
const seoRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/seo', seoOptions)

    done()
}

export default seoRoute
