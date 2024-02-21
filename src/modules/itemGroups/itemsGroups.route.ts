import { RouteOptions, type FastifyInstance } from 'fastify'
import { browseGroupsOptions} from './itemGroups.options'

const itemGroupsRoutes = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    // Get all items
    fastify.get('/partcategories', browseGroupsOptions)
    // fastify.get('/browseFacet',browseFacetOption)

    done()
}

export default itemGroupsRoutes
