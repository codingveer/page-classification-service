import { RouteOptions, type FastifyInstance } from 'fastify'
import { navigationCategoryOptions } from './compositeNavigationCategory.options'

const navigationCatgoryRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/v2/nav-categories/:category', navigationCategoryOptions)

    done()
}

export default navigationCatgoryRoute

