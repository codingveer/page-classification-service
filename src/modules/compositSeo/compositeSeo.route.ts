import { RouteOptions, type FastifyInstance } from 'fastify'
import { seoBrandsOptions, seoMakesOptions, seoPartsOptions } from './compositeSeo.options'

const compositeSeoRoute = (fastify: FastifyInstance, options: RouteOptions, done: () => void): void => {
    fastify.get('/v2/brands', seoBrandsOptions)
    fastify.get('/v2/makes', seoMakesOptions)
    fastify.get('/v2/parts', seoPartsOptions)

    done()
}

export default compositeSeoRoute

